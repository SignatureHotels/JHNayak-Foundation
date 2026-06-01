import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { describe, expect, it, vi } from 'vitest';

import { AuthService } from './auth.service';

function createAuthService(params: {
  executeSql: ReturnType<typeof vi.fn>;
  consumePasswordResetOtp?: ReturnType<typeof vi.fn>;
  assertPasswordResetRequestAllowed?: ReturnType<typeof vi.fn>;
  assertPasswordResetNotLocked?: ReturnType<typeof vi.fn>;
  setPasswordResetOtp?: ReturnType<typeof vi.fn>;
}) {
  return new AuthService(
    {} as never,
    { executeSql: params.executeSql } as never,
    {} as never,
    { queueUserEmail: vi.fn() } as never,
    { get: vi.fn() } as never,
    {} as never,
    {
      assertPasswordResetRequestAllowed:
        params.assertPasswordResetRequestAllowed ??
        vi.fn().mockResolvedValue(undefined),
      assertPasswordResetNotLocked:
        params.assertPasswordResetNotLocked ??
        vi.fn().mockResolvedValue(undefined),
      setPasswordResetOtp:
        params.setPasswordResetOtp ?? vi.fn().mockResolvedValue(undefined),
      consumePasswordResetOtp:
        params.consumePasswordResetOtp ??
        vi.fn().mockResolvedValue({ status: 'valid' }),
    } as never,
    {} as never
  );
}

describe('AuthService password reuse protection', () => {
  it('rejects profile password changes that reuse the current password', async () => {
    const password = 'StrongReuse#2026';
    const currentHash = await bcrypt.hash(password, 10);
    const executeSql = vi.fn().mockResolvedValue({
      rows: [
        {
          password: currentHash,
          email: 'user@example.com',
          first_name: 'User',
        },
      ],
    });
    const service = createAuthService({ executeSql });

    await expect(
      service.changePassword(12, {
        currentPassword: password,
        newPassword: password,
      })
    ).rejects.toThrow(BadRequestException);

    expect(executeSql).toHaveBeenCalledTimes(1);
  });

  it('rejects reset password submissions that reuse the current password', async () => {
    const password = 'StrongReuse#2026';
    const currentHash = await bcrypt.hash(password, 10);
    const executeSql = vi.fn().mockResolvedValue({
      rows: [
        {
          user_id: 12,
          email: 'user@example.com',
          first_name: 'User',
          password: currentHash,
        },
      ],
    });
    const consumePasswordResetOtp = vi
      .fn()
      .mockResolvedValue({ status: 'valid' });
    const service = createAuthService({
      executeSql,
      consumePasswordResetOtp,
    });

    await expect(
      service.resetPassword({
        email: 'user@example.com',
        otp: '123456',
        newPassword: password,
      })
    ).rejects.toThrow(BadRequestException);

    expect(consumePasswordResetOtp).toHaveBeenCalledTimes(1);
    expect(executeSql).toHaveBeenCalledTimes(1);
  });
});

describe('AuthService forgot-password enumeration protection', () => {
  it('returns the same success response for existing and missing emails', async () => {
    vi.useFakeTimers();
    try {
      const executeSql = vi
        .fn()
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{ email: 'user@example.com', first_name: 'User' }],
        });
      const service = createAuthService({ executeSql });

      const missingPromise = service.forgotPassword('missing@example.com');
      await vi.advanceTimersByTimeAsync(400);
      const missingResponse = await missingPromise;

      const existingPromise = service.forgotPassword('user@example.com');
      await vi.advanceTimersByTimeAsync(400);
      const existingResponse = await existingPromise;

      expect(existingResponse).toEqual(missingResponse);
    } finally {
      vi.useRealTimers();
    }
  });
});
