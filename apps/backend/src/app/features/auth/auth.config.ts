import { BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions } from 'express';

const DEFAULT_SIGNUP_EMAIL_DOMAINS = [
  'equitiesfirst.com',
  'buysideresearch.net',
  'bernailab.com',
] as const;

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
  if (!raw) {
    return [...DEFAULT_SIGNUP_EMAIL_DOMAINS];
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
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain || !allowed.includes(domain)) {
    throw new BadRequestException(
      'Email domain not allowed. Access restricted to approved domains.'
    );
  }
}

/**
 * Public browser origin for links in outbound email (welcome, admin updates, etc.).
 * Set `FRONTEND_URL` in each environment (e.g. `http://localhost:3000` locally,
 * `https://equitiesfirst.argus.bernailab.com` in production). Optional fallbacks:
 * `PUBLIC_APP_URL`, `APP_BASE_URL`.
 */
export function resolvePublicFrontendBaseUrl(
  configService: ConfigService,
  logger?: Pick<Logger, 'warn'>
): string {
  const raw =
    configService.get<string>('FRONTEND_URL')?.trim() ||
    configService.get<string>('PUBLIC_APP_URL')?.trim() ||
    configService.get<string>('APP_BASE_URL')?.trim() ||
    '';
  const base = raw.replace(/\/+$/, '');
  const nodeEnv = (configService.get<string>('NODE_ENV') || '').trim();

  if (!base) {
    if (nodeEnv === 'production') {
      logger?.warn(
        'FRONTEND_URL (or PUBLIC_APP_URL / APP_BASE_URL) is not set. Email links will fall back to http://localhost:3000. Set FRONTEND_URL to your deployed app origin.'
      );
    }
    return 'http://localhost:3000';
  }

  if (
    nodeEnv === 'production' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/i.test(base)
  ) {
    logger?.warn(
      `FRONTEND_URL is "${base}" in production. Use your public HTTPS origin so email login links are correct.`
    );
  }

  return base;
}

/** TTL for signup and password-reset OTP keys in Redis (seconds only; expiry is Redis EX). */
export function getAuthOtpTtlSeconds(configService: ConfigService): number {
  const raw = configService.get<string>('AUTH_OTP_TTL_SECONDS')?.trim();
  if (raw && /^\d+$/.test(raw)) {
    return Math.min(Math.max(Number(raw), 60), 3600);
  }
  return 600;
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
