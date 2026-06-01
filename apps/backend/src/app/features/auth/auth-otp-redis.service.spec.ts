import { HttpException, HttpStatus } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { describe, expect, it } from 'vitest';

import { AuthOtpRedisService } from './auth-otp-redis.service';

class FakeRedisMulti {
  private readonly operations: Array<() => Promise<unknown>> = [];

  constructor(private readonly redis: FakeRedis) {}

  set(key: string, value: string, ...args: unknown[]) {
    this.operations.push(() => this.redis.set(key, value, ...args));
    return this;
  }

  del(...keys: string[]) {
    this.operations.push(() => this.redis.del(...keys));
    return this;
  }

  async exec() {
    for (const operation of this.operations) {
      await operation();
    }
    return [];
  }
}

class FakeRedis {
  status = 'ready';
  private readonly values = new Map<string, string>();

  connect(callback?: (err?: Error) => void) {
    this.status = 'ready';
    callback?.();
  }

  multi() {
    return new FakeRedisMulti(this);
  }

  async set(key: string, value: string, ..._args: unknown[]) {
    this.values.set(key, value);
    return 'OK';
  }

  async get(key: string) {
    return this.values.get(key) ?? null;
  }

  async incr(key: string) {
    const next = Number(this.values.get(key) ?? '0') + 1;
    this.values.set(key, String(next));
    return next;
  }

  async expire(_key: string, _seconds: number) {
    return 1;
  }

  async del(...keys: string[]) {
    let deleted = 0;
    for (const key of keys) {
      if (this.values.delete(key)) {
        deleted += 1;
      }
    }
    return deleted;
  }
}

function createService(config: Record<string, string> = {}) {
  const configService = {
    get: (key: string) => config[key],
  } as unknown as ConfigService;

  return new AuthOtpRedisService(configService, new FakeRedis() as never);
}

describe('AuthOtpRedisService password-reset OTP throttling', () => {
  it('locks and invalidates password-reset OTP after too many wrong attempts', async () => {
    const service = createService({
      AUTH_OTP_MAX_ATTEMPTS: '3',
      AUTH_OTP_LOCK_SECONDS: '900',
    });

    await service.setPasswordResetOtp('user@example.com', '123456');

    for (let i = 0; i < 2; i += 1) {
      await expect(
        service.consumePasswordResetOtp('user@example.com', '000000')
      ).resolves.toEqual({ status: 'invalid' });
    }

    await expect(
      service.consumePasswordResetOtp('user@example.com', '000000')
    ).resolves.toEqual({ status: 'locked' });

    await expect(
      service.consumePasswordResetOtp('user@example.com', '123456')
    ).resolves.toEqual({ status: 'locked' });
  });

  it('clears failed password-reset attempts after a valid OTP', async () => {
    const service = createService({ AUTH_OTP_MAX_ATTEMPTS: '3' });

    await service.setPasswordResetOtp('user@example.com', '123456');

    await service.consumePasswordResetOtp('user@example.com', '000000');
    await service.consumePasswordResetOtp('user@example.com', '111111');

    await expect(
      service.consumePasswordResetOtp('user@example.com', '123456')
    ).resolves.toEqual({ status: 'valid' });

    await service.setPasswordResetOtp('user@example.com', '654321');

    await expect(
      service.consumePasswordResetOtp('user@example.com', '654321')
    ).resolves.toEqual({ status: 'valid' });
  });

  it('rate-limits repeated forgot-password OTP requests', async () => {
    const service = createService({
      AUTH_FORGOT_PASSWORD_RATE_LIMIT_MAX: '1',
      AUTH_FORGOT_PASSWORD_RATE_LIMIT_WINDOW_SECONDS: '900',
    });

    await expect(
      service.assertPasswordResetRequestAllowed({
        normalizedEmail: 'user@example.com',
        ip: '127.0.0.1',
      })
    ).resolves.toBeUndefined();

    try {
      await service.assertPasswordResetRequestAllowed({
        normalizedEmail: 'user@example.com',
        ip: '192.0.2.10',
      });
      throw new Error('Expected request limiter to throw');
    } catch (error) {
      expect(error).toBeInstanceOf(HttpException);
      expect((error as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
  });
});
