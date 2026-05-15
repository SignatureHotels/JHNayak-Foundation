import {
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

import { REDIS_CLIENT } from '../../common/redis/redis.constants';
import { getAuthOtpTtlSeconds } from './auth.config';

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

  async setPasswordResetOtp(normalizedEmail: string, otp: string): Promise<void> {
    const key = this.passwordResetKey(normalizedEmail);
    const ttl = getAuthOtpTtlSeconds(this.configService);
    await this.withRedis(() => this.redis.set(key, otp, 'EX', ttl));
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
  ): Promise<boolean> {
    const key = this.passwordResetKey(normalizedEmail);
    return this.consumeOtpKey(key, submittedOtp);
  }

  async deleteSignupOtp(normalizedEmail: string): Promise<void> {
    const key = this.signupKey(normalizedEmail);
    await this.withRedis(() => this.redis.del(key));
  }

  async deletePasswordResetOtp(normalizedEmail: string): Promise<void> {
    const key = this.passwordResetKey(normalizedEmail);
    await this.withRedis(() => this.redis.del(key));
  }

  private async consumeOtpKey(key: string, submittedOtp: string): Promise<boolean> {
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

  private signupKey(normalizedEmail: string) {
    return `auth:otp:signup:${normalizedEmail}`;
  }

  private passwordResetKey(normalizedEmail: string) {
    return `auth:otp:pwreset:${normalizedEmail}`;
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
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }
      this.logger.error('Redis OTP operation failed');
      throw new ServiceUnavailableException('OTP service unavailable');
    }
  }
}
