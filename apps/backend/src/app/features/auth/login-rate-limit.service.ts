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
  getLoginRateLimitMaxAttempts,
  getLoginRateLimitWindowSeconds,
} from './auth.config';

@Injectable()
export class LoginRateLimitService {
  private readonly logger = new Logger(LoginRateLimitService.name);

  constructor(
    private readonly configService: ConfigService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  async assertAllowed(params: { email: string; ip?: string }): Promise<void> {
    const key = this.getKey(params.email, params.ip);
    const maxAttempts = getLoginRateLimitMaxAttempts(this.configService);

    await this.withRedis(async () => {
      const attempts = Number((await this.redis.get(key)) || '0');
      if (attempts >= maxAttempts) {
        throw new HttpException(
          'Too many login attempts. Please try again later.',
          HttpStatus.TOO_MANY_REQUESTS
        );
      }
    });
  }

  async recordFailure(params: { email: string; ip?: string }): Promise<void> {
    const key = this.getKey(params.email, params.ip);
    const windowSeconds = getLoginRateLimitWindowSeconds(this.configService);

    await this.withRedis(async () => {
      const attempts = await this.redis.incr(key);
      if (attempts === 1) {
        await this.redis.expire(key, windowSeconds);
      }
    });
  }

  async reset(params: { email: string; ip?: string }): Promise<void> {
    const key = this.getKey(params.email, params.ip);
    await this.withRedis(() => this.redis.del(key));
  }

  private getKey(email: string, ip?: string): string {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedIp = (ip || 'unknown').trim();
    const digest = crypto
      .createHash('sha256')
      .update(`${normalizedEmail}|${normalizedIp}`)
      .digest('hex');
    return `auth:login-fail:${digest}`;
  }

  private async withRedis<T>(operation: () => Promise<T>): Promise<T> {
    try {
      if (this.redis.status === 'wait') {
        await this.redis.connect((err) => {
          if (err) {
            this.logger.error(
              'Error connecting to Redis (login rate limit)',
              err
            );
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
      this.logger.error('Redis login rate-limit operation failed');
      throw new ServiceUnavailableException('Login rate limit unavailable');
    }
  }
}
