import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import crypto from 'crypto';

import { REDIS_CLIENT } from '../../common/redis/redis.constants';
import {
  getAuthOtpLockSeconds,
  getAuthOtpMaxAttempts,
  getAuthOtpTtlSeconds,
  getForgotPasswordRateLimitMax,
  getForgotPasswordRateLimitWindowSeconds,
} from './auth.config';

export type PasswordResetOtpConsumeResult =
  | { status: 'valid' }
  | { status: 'invalid' }
  | { status: 'locked' };

@Injectable()
export class AuthOtpRedisService {
  private readonly logger = new Logger(AuthOtpRedisService.name);

  constructor(
    private readonly configService: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  async setSignupOtp(normalizedEmail: string, otp: string): Promise<void> {
    const key = this.signupKey(normalizedEmail);
    const ttl = getAuthOtpTtlSeconds(this.configService);
    await this.withRedis(() => this.redis.set(key, otp, 'EX', ttl));
  }

  async setPasswordResetOtp(
    normalizedEmail: string,
    otp: string
  ): Promise<void> {
    const key = this.passwordResetKey(normalizedEmail);
    const ttl = getAuthOtpTtlSeconds(this.configService);
    await this.withRedis(async () => {
      await this.redis
        .multi()
        .set(key, otp, 'EX', ttl)
        .del(this.passwordResetAttemptsKey(normalizedEmail))
        .exec();
    });
  }

  async assertPasswordResetRequestAllowed(params: {
    normalizedEmail: string;
    ip?: string;
  }): Promise<void> {
    const key = this.passwordResetRequestKey(params.normalizedEmail);
    const maxRequests = getForgotPasswordRateLimitMax(this.configService);
    const windowSeconds = getForgotPasswordRateLimitWindowSeconds(
      this.configService
    );

    await this.withRedis(async () => {
      const requests = await this.redis.incr(key);
      if (requests === 1) {
        await this.redis.expire(key, windowSeconds);
      }
      if (requests > maxRequests) {
        throw new HttpException(
          'Too many password reset requests. Please try again later.',
          HttpStatus.TOO_MANY_REQUESTS
        );
      }
    });
  }

  async assertPasswordResetNotLocked(normalizedEmail: string): Promise<void> {
    await this.withRedis(async () => {
      const locked = await this.redis.get(
        this.passwordResetLockKey(normalizedEmail)
      );
      if (locked) {
        throw new HttpException(
          'Too many invalid OTP attempts. Request a new code later.',
          HttpStatus.TOO_MANY_REQUESTS
        );
      }
    });
  }

  /**
   * Returns true if OTP matched and key was removed (one-time use).
   * Returns false if key missing (expired or never set).
   */
  async consumeSignupOtp(
    normalizedEmail: string,
    submittedOtp: string
  ): Promise<boolean> {
    const key = this.signupKey(normalizedEmail);
    return this.consumeOtpKey(key, submittedOtp);
  }

  async consumePasswordResetOtp(
    normalizedEmail: string,
    submittedOtp: string
  ): Promise<PasswordResetOtpConsumeResult> {
    const key = this.passwordResetKey(normalizedEmail);
    return this.consumePasswordResetOtpKey(normalizedEmail, key, submittedOtp);
  }

  async deleteSignupOtp(normalizedEmail: string): Promise<void> {
    const key = this.signupKey(normalizedEmail);
    await this.withRedis(() => this.redis.del(key));
  }

  async deletePasswordResetOtp(normalizedEmail: string): Promise<void> {
    const key = this.passwordResetKey(normalizedEmail);
    await this.withRedis(() => this.redis.del(key));
  }

  private async consumeOtpKey(
    key: string,
    submittedOtp: string
  ): Promise<boolean> {
    return this.withRedis(async () => {
      const stored = await this.redis.get(key);
      if (stored == null) {
        return false;
      }
      if (stored !== submittedOtp) {
        return false;
      }
      await this.redis.del(key);
      return true;
    });
  }

  private async consumePasswordResetOtpKey(
    normalizedEmail: string,
    key: string,
    submittedOtp: string
  ): Promise<PasswordResetOtpConsumeResult> {
    return this.withRedis(async () => {
      const lockKey = this.passwordResetLockKey(normalizedEmail);
      const locked = await this.redis.get(lockKey);
      if (locked) {
        return { status: 'locked' };
      }

      const stored = await this.redis.get(key);
      if (stored == null) {
        return { status: 'invalid' };
      }

      const attemptsKey = this.passwordResetAttemptsKey(normalizedEmail);

      if (stored !== submittedOtp) {
        const attempts = await this.redis.incr(attemptsKey);
        if (attempts === 1) {
          await this.redis.expire(
            attemptsKey,
            getAuthOtpTtlSeconds(this.configService)
          );
        }

        if (attempts >= getAuthOtpMaxAttempts(this.configService)) {
          this.logger.warn('Password reset OTP locked after failed attempts');
          await this.redis
            .multi()
            .set(lockKey, '1', 'EX', getAuthOtpLockSeconds(this.configService))
            .del(key)
            .del(attemptsKey)
            .exec();
          return { status: 'locked' };
        }

        return { status: 'invalid' };
      }

      await this.redis.multi().del(key).del(attemptsKey).del(lockKey).exec();

      return { status: 'valid' };
    });
  }

  private signupKey(normalizedEmail: string) {
    return `auth:otp:signup:${normalizedEmail}`;
  }

  private passwordResetKey(normalizedEmail: string) {
    return `auth:otp:pwreset:${normalizedEmail}`;
  }

  private passwordResetAttemptsKey(normalizedEmail: string) {
    return `auth:otp:pwreset:attempts:${this.digest(normalizedEmail)}`;
  }

  private passwordResetLockKey(normalizedEmail: string) {
    return `auth:otp:pwreset:lock:${this.digest(normalizedEmail)}`;
  }

  private passwordResetRequestKey(normalizedEmail: string) {
    return `auth:otp:pwreset:req:${this.digest(normalizedEmail)}`;
  }

  private digest(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex');
  }

  private async withRedis<T>(operation: () => Promise<T>): Promise<T> {
    try {
      if (this.redis.status === 'wait') {
        await this.redis.connect((err) => {
          if (err) {
            this.logger.error('Error connecting to Redis (OTP)', err);
            throw new ServiceUnavailableException('Error connecting to Redis');
          }
        });
      }

      return await operation();
    } catch (error) {
      if (
        error instanceof HttpException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }
      this.logger.error('Redis OTP operation failed');
      throw new ServiceUnavailableException('OTP service unavailable');
    }
  }
}
