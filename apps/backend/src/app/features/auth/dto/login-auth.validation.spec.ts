/**
 * Regression: malformed `POST /auth/login` JSON must fail validation (HTTP 400
 * via the same global ValidationPipe as `main.ts`), not reach `AuthService.login`.
 */
import 'reflect-metadata';
import type { ArgumentMetadata } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';

import { createAppValidationPipe } from '../../../common/pipes/app-validation.pipe';
import { LoginDto } from './auth.dto';

const loginBodyMeta: ArgumentMetadata = {
  type: 'body',
  metatype: LoginDto,
  data: '',
};

describe('LoginDto (class-validator)', () => {
  const opts = { whitelist: true, forbidNonWhitelisted: true };

  it('rejects empty JSON body {}', () => {
    const dto = plainToInstance(LoginDto, {});
    expect(validateSync(dto, opts).length).toBeGreaterThan(0);
  });

  it('rejects missing password', () => {
    const dto = plainToInstance(LoginDto, { email: 'a@b.com' });
    const errors = validateSync(dto, opts);
    expect(errors.some((e) => e.property === 'password')).toBe(true);
  });

  it('rejects missing email', () => {
    const dto = plainToInstance(LoginDto, { password: 'secret' });
    const errors = validateSync(dto, opts);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('rejects blank email and password after trim', () => {
    const dto = plainToInstance(LoginDto, { email: '   ', password: '  ' });
    expect(validateSync(dto, opts).length).toBeGreaterThan(0);
  });

  it('rejects invalid email format', () => {
    const dto = plainToInstance(LoginDto, {
      email: 'not-an-email',
      password: 'validpass',
    });
    const errors = validateSync(dto, opts);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('rejects non-string email', () => {
    const dto = plainToInstance(LoginDto, {
      email: 123 as unknown as string,
      password: 'x',
    });
    const errors = validateSync(dto, opts);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('rejects non-string password', () => {
    const dto = plainToInstance(LoginDto, {
      email: 'a@b.com',
      password: 12345 as unknown as string,
    });
    const errors = validateSync(dto, opts);
    expect(errors.some((e) => e.property === 'password')).toBe(true);
  });
});

describe('LoginDto (ValidationPipe same as bootstrap)', () => {
  const pipe = createAppValidationPipe();

  it('throws BadRequestException for {}', async () => {
    await expect(pipe.transform({}, loginBodyMeta)).rejects.toThrow(
      BadRequestException
    );
  });

  it('throws BadRequestException when password missing', async () => {
    await expect(
      pipe.transform({ email: 'user@example.com' }, loginBodyMeta)
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when email missing', async () => {
    await expect(
      pipe.transform({ password: 'secret' }, loginBodyMeta)
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException for unknown properties (forbidNonWhitelisted)', async () => {
    await expect(
      pipe.transform(
        {
          email: 'a@b.com',
          password: 'secret',
          extraField: 'not-allowed',
        },
        loginBodyMeta
      )
    ).rejects.toThrow(BadRequestException);
  });

  it('transforms and accepts valid credentials shape', async () => {
    const out = (await pipe.transform(
      { email: ' User@Example.COM ', password: ' correct-horse ' },
      loginBodyMeta
    )) as LoginDto;
    expect(out.email).toBe('user@example.com');
    expect(out.password).toBe('correct-horse');
  });
});
