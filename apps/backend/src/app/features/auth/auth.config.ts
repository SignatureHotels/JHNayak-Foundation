import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions } from 'express';

type SupportedSameSite = 'lax' | 'strict' | 'none';
export type JwtExpiresIn =
  | number
  | `${number}ms`
  | `${number}s`
  | `${number}m`
  | `${number}h`
  | `${number}d`;

const DURATION_PATTERN = /^(\d+)(ms|s|m|h|d)$/i;
const DEFAULT_ACCESS_TOKEN_TTL = '10m';
const DEFAULT_REFRESH_TOKEN_TTL = '2h';
const DEFAULT_REFRESH_REUSE_GRACE_MS = 5000;
const DEFAULT_LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 5;
const DEFAULT_LOGIN_RATE_LIMIT_WINDOW_SECONDS = 300;
const DEFAULT_AUTH_OTP_TTL_SECONDS = 900;
const DEFAULT_AUTH_OTP_MAX_ATTEMPTS = 3;
const DEFAULT_AUTH_OTP_LOCK_SECONDS = 900;
const DEFAULT_FORGOT_PASSWORD_RATE_LIMIT_MAX = 1;
const DEFAULT_FORGOT_PASSWORD_RATE_LIMIT_WINDOW_SECONDS = 900;

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value == null) {
    return fallback;
  }

  return value.trim().toLowerCase() === 'true';
}

function parseSameSite(value: string | undefined): SupportedSameSite {
  const normalized = value?.trim().toLowerCase();
  if (
    normalized === 'lax' ||
    normalized === 'strict' ||
    normalized === 'none'
  ) {
    return normalized;
  }

  return 'lax';
}

function parseDurationToMs(value: string): number {
  const normalized = value.trim().toLowerCase();
  if (/^\d+$/.test(normalized)) {
    return Number(normalized) * 1000;
  }

  const match = DURATION_PATTERN.exec(normalized);
  if (!match) {
    throw new Error(
      `Invalid duration "${value}". Use values like 15m, 24h, 7d, or seconds as a number.`
    );
  }

  const amount = Number(match[1]);
  const unit = match[2];
  const multiplier =
    unit === 'ms'
      ? 1
      : unit === 's'
      ? 1000
      : unit === 'm'
      ? 60_000
      : unit === 'h'
      ? 3_600_000
      : 86_400_000;

  return amount * multiplier;
}

export function resolveJwtSecret(configService: ConfigService): string {
  const secret = configService.getOrThrow<string>('JWT_SECRET');
  const trimmed = secret.trim();

  if (!trimmed) {
    throw new Error(
      'JWT_SECRET is set but empty; set a strong secret in the environment'
    );
  }

  return trimmed;
}

export function resolveRefreshTokenSecret(
  configService: ConfigService
): string {
  const refreshSecret = configService.get<string>('REFRESH_TOKEN_SECRET');
  const trimmed = refreshSecret?.trim();

  if (trimmed) {
    return trimmed;
  }

  return resolveJwtSecret(configService);
}

export function getAccessTokenTtl(configService: ConfigService): JwtExpiresIn {
  const raw = configService.get<string>('ACCESS_TOKEN_TTL')?.trim();
  if (!raw) {
    return DEFAULT_ACCESS_TOKEN_TTL;
  }

  if (/^\d+$/.test(raw)) {
    return Number(raw);
  }

  const normalized = raw.toLowerCase();
  if (!DURATION_PATTERN.test(normalized)) {
    throw new Error(
      `Invalid ACCESS_TOKEN_TTL "${raw}". Use values like 15m, 24h, or seconds as a number.`
    );
  }

  return normalized as JwtExpiresIn;
}

export function getRefreshTokenTtl(configService: ConfigService): string {
  return (
    configService.get<string>('REFRESH_TOKEN_TTL')?.trim() ??
    DEFAULT_REFRESH_TOKEN_TTL
  );
}

export function getRefreshTokenTtlMs(configService: ConfigService): number {
  return parseDurationToMs(getRefreshTokenTtl(configService));
}

export function getRefreshTokenTtlSeconds(
  configService: ConfigService
): number {
  return Math.max(1, Math.floor(getRefreshTokenTtlMs(configService) / 1000));
}

export function getRefreshReuseGraceMs(configService: ConfigService): number {
  const raw = configService.get<string>('REFRESH_REUSE_GRACE_MS')?.trim();
  if (!raw) {
    return DEFAULT_REFRESH_REUSE_GRACE_MS;
  }

  return /^\d+$/.test(raw) ? Number(raw) : parseDurationToMs(raw);
}

export function getRefreshCookieOptions(
  configService: ConfigService
): CookieOptions {
  const sameSite = parseSameSite(
    configService.get<string>('AUTH_COOKIE_SAMESITE')
  );
  const domain = configService.get<string>('AUTH_COOKIE_DOMAIN')?.trim();
  const secure = parseBoolean(
    configService.get<string>('AUTH_COOKIE_SECURE'),
    configService.get<string>('NODE_ENV') === 'production'
  );
  const cookiePath = configService.get<string>('AUTH_COOKIE_PATH')?.trim();

  return {
    httpOnly: true,
    secure,
    sameSite,
    domain: domain || undefined,
    // Default to "/" so refresh cookie is sent even when API is served behind
    // a reverse-proxy prefix like "/api" (frontend often uses VITE_API_URL=/api).
    path: cookiePath || '/',
    maxAge: getRefreshTokenTtlMs(configService),
  };
}

export function getAllowedSignupEmailDomains(
  configService: ConfigService
): string[] {
  const raw = configService.get<string>('ALLOWED_EMAIL_DOMAINS')?.trim();
  // Empty / unset = allow any email domain (open registration).
  if (!raw) {
    return [];
  }

  return raw
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

export function assertAllowedSignupEmailDomain(
  email: string,
  configService: ConfigService
): void {
  const allowed = getAllowedSignupEmailDomains(configService);
  // No configured allowlist → any valid email may register.
  if (allowed.length === 0) {
    return;
  }

  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain || !allowed.includes(domain)) {
    throw new BadRequestException(
      'Email domain not allowed. Access restricted to approved domains.'
    );
  }
}

/** TTL for signup and password-reset OTP keys in Redis (seconds only; expiry is Redis EX). */
export function getAuthOtpTtlSeconds(configService: ConfigService): number {
  const raw = configService.get<string>('AUTH_OTP_TTL_SECONDS')?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 60), 3600);
  }
  return DEFAULT_AUTH_OTP_TTL_SECONDS;
}

export function getAuthOtpMaxAttempts(configService: ConfigService): number {
  const raw = configService.get<string>('AUTH_OTP_MAX_ATTEMPTS')?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 1), 20);
  }
  return DEFAULT_AUTH_OTP_MAX_ATTEMPTS;
}

export function getAuthOtpLockSeconds(configService: ConfigService): number {
  const raw = configService.get<string>('AUTH_OTP_LOCK_SECONDS')?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 60), 86_400);
  }
  return DEFAULT_AUTH_OTP_LOCK_SECONDS;
}

export function getForgotPasswordRateLimitMax(
  configService: ConfigService
): number {
  const raw = configService
    .get<string>('AUTH_FORGOT_PASSWORD_RATE_LIMIT_MAX')
    ?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 1), 50);
  }
  return DEFAULT_FORGOT_PASSWORD_RATE_LIMIT_MAX;
}

export function getForgotPasswordRateLimitWindowSeconds(
  configService: ConfigService
): number {
  const raw = configService
    .get<string>('AUTH_FORGOT_PASSWORD_RATE_LIMIT_WINDOW_SECONDS')
    ?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 60), 86_400);
  }
  return DEFAULT_FORGOT_PASSWORD_RATE_LIMIT_WINDOW_SECONDS;
}

export function getLoginRateLimitMaxAttempts(
  configService: ConfigService
): number {
  const raw = configService
    .get<string>('AUTH_LOGIN_RATE_LIMIT_MAX_ATTEMPTS')
    ?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 1), 100);
  }
  return DEFAULT_LOGIN_RATE_LIMIT_MAX_ATTEMPTS;
}

export function getLoginRateLimitWindowSeconds(
  configService: ConfigService
): number {
  const raw = configService
    .get<string>('AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS')
    ?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 60), 3600);
  }
  return DEFAULT_LOGIN_RATE_LIMIT_WINDOW_SECONDS;
}

export function getLegacyRefreshCookieOptions(
  configService: ConfigService
): CookieOptions {
  // Backward-compatible cleanup for previously issued cookies scoped to "/auth".
  // We clear this path on login/refresh/logout to avoid duplicate-name cookies.
  return { ...getRefreshCookieOptions(configService), path: '/auth' };
}

export function readCookieValue(
  cookieHeader: string | undefined,
  name: string
): string | null {
  if (!cookieHeader) {
    return null;
  }

  const prefix = `${name}=`;
  for (const part of cookieHeader.split(';')) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(prefix)) {
      continue;
    }

    return decodeURIComponent(trimmed.slice(prefix.length));
  }

  return null;
}
