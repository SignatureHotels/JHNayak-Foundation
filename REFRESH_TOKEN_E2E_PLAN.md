# Refresh Token End-to-End Implementation Plan

## Goal
Add secure refresh token support across `apps/backend` and `apps/frontend` so users get short-lived access tokens with seamless renewal, while preserving UX and meeting VAPT standards.

## Current State (Analyzed)
- Backend `POST /auth/login` returns only `access_token` + `user`.
- Access token TTL is `24h`; no refresh endpoint/session table/revocation.
- Auth is enforced by `AuthMiddleware` with bearer token checks.
- Frontend stores token in `localStorage` and injects it via Axios request interceptor.
- On `401/402`, frontend logs out immediately (no refresh attempt).
- Route guards are based on `localStorage` token presence.

## Target Model
- Access token: short-lived JWT (`10-15m`) in `Authorization` header.
- Refresh token: long-lived rotating token in `HttpOnly` cookie (never JS-readable).
- Server-side session store: Redis-backed refresh session store (hashed refresh token, TTL, revocation, rotation metadata).
- Rotate refresh token on every refresh call; invalidate old token immediately.

## Phase 0 - Security Baseline Prereqs
- Remove insecure JWT secret fallbacks (`process.env.JWT_SECRET || 'secretKey'`).
- Remove auth-adjacent debug logs that could expose sensitive context.
- Replace `any` auth payloads with DTOs and strict validation.
- Ensure validation pipe with `whitelist` + `forbidNonWhitelisted` is active for auth inputs.
- Ensure no token/cookie values are logged.

## Phase 1 - Backend Session Persistence (Redis)
- Use Redis as the refresh-session store (no new DB tables).
- Store only **hashed** refresh tokens + session metadata; never store raw refresh token.
- Use Redis TTL as the refresh-token expiration mechanism.
- Use rotation to prevent reuse; detect replay by tracking “used” tokens briefly.

### Redis Key Design (Implementation-Ready)

#### Keyspace + Values

| Key | Type | TTL | Value | Purpose |
|---|---|---:|---|---|
| `auth:rt:<refreshHash>` | string (JSON) | refresh TTL | `{ userId, sessionId, familyId, rot, ua, createdIp, lastIp, createdAt, lastUsedAt, status }` | Primary lookup by refresh token hash. |
| `auth:sess:<sessionId>` | string (JSON) | refresh TTL | same payload + `refreshHash` | Quick revoke by session id (logout). |
| `auth:user:<userId>:sessions` | set | refresh TTL (or no TTL) | session ids | Logout-all and session enumeration. |
| `auth:rt-used:<refreshHash>` | string | short (e.g. 10m) | `1` | Replay detection for rotated tokens (deny if presented again). |
| `auth:lock:refresh:<sessionId>` | string | short (e.g. 5s) | request id | Single-flight rotation lock to avoid race duplicates. |

#### Rotation Rule (Atomic)
- On `/auth/refresh`:
  - Look up by `auth:rt:<oldHash>`.
  - If not found → 401.
  - If `auth:rt-used:<oldHash>` exists → treat as reuse → revoke family (see Phase 3) and 401.
  - Under a lock, create new refresh token/hash and:
    - write `auth:rt:<newHash>` + `auth:sess:<sessionId>` updates
    - mark `auth:rt-used:<oldHash>` for short TTL
    - delete `auth:rt:<oldHash>`

#### Cleanup
- TTL expiration handles most cleanup.
- A periodic job can prune `auth:user:<userId>:sessions` sets by removing missing `auth:sess:<sessionId>` members.

## Phase 2 - Backend Auth Endpoints
- Extend auth APIs:
  - `POST /auth/login`: authenticate, create session, set refresh cookie, return access token + user.
  - `POST /auth/refresh`: validate cookie, rotate session/token, return new access token, set new cookie.
  - `POST /auth/logout`: revoke current session and clear refresh cookie.
  - `POST /auth/logout-all` (optional): revoke all sessions for user.
- Cookie attributes:
  - `HttpOnly=true`, `Secure` by env, `SameSite=lax/strict`, scoped path, explicit max-age.
- Keep generic client errors (`Unauthorized`, `Invalid session`).

## Phase 3 - Backend Service Architecture
- Introduce dedicated session service in auth domain:
  - generate access + refresh tokens
  - hash/verify refresh token
  - create/rotate/revoke session(s)
  - replay detection logic
- Keep one canonical JWT verify/sign path to avoid drift.
- Centralize token TTL/cookie config in validated config service.

## Phase 4 - Frontend Refresh Flow
- Add Axios `withCredentials: true` to support refresh cookie.
- Implement response interceptor refresh strategy:
  1. request fails with `401` on protected API
  2. call `/auth/refresh` once (single-flight lock)
  3. retry failed request with new access token
  4. if refresh fails, clear session and redirect to login
- Queue concurrent 401-failed requests while refresh is running.
- Keep deduped logout toast behavior and existing redirect UX.

## Phase 5 - Frontend State and UI
- Move from pure localStorage checks to auth state lifecycle:
  - `isAuthenticated`, `isRefreshing`, `accessToken`
- App bootstrap:
  - if no valid access token, try one refresh before forcing login.
- `Login` flow:
  - continue storing/setting access token from login response
  - do not handle refresh token in JS (cookie-only).
- Route guards:
  - wait for bootstrap refresh before redirecting.

## Phase 6 - Shared Types Updates
- Update `packages/shared-utility/src/lib/types/auth.ts` with:
  - `RefreshResponse` (`access_token`)
  - logout response types (if needed)
  - any session/meta responses used by UI hooks.
- Re-export from shared index and consume in backend/frontend auth hooks.

## Phase 7 - Configuration
- Backend env additions:
  - `ACCESS_TOKEN_TTL`
  - `REFRESH_TOKEN_TTL`
  - `REFRESH_TOKEN_SECRET` (if HMAC/pepper strategy)
  - `AUTH_COOKIE_DOMAIN`
  - `AUTH_COOKIE_SECURE`
  - `AUTH_COOKIE_SAMESITE`
- Keep strict CORS allowlist + `credentials: true`.
- Ensure frontend API URL stays env-driven (no hardcoded domains).

## Phase 8 - Tests
- Backend unit:
  - session create/rotate/revoke/replay paths
  - expiry and revoked-token behavior
- Backend integration/e2e:
  - login sets refresh cookie
  - refresh rotates and invalidates prior token
  - logout clears cookie and blocks refresh
- Frontend tests:
  - one 401 -> refresh -> retry success
  - concurrent 401s -> single refresh call
  - refresh failure -> logout event + redirect
- Security verification:
  - no sensitive logs
  - cookie flags validated per env
  - auth rate limits for login/refresh/logout routes

## Phase 9 - Rollout Plan
- Deploy backend refresh/session support first, keeping existing login response compatible.
- Deploy frontend refresh interceptor and bootstrap logic.
- Monitor auth metrics:
  - refresh success/failure rate
  - session replay detections
  - unexpected logout spikes
- After stabilization:
  - reduce access token TTL from current `24h` to target short TTL.

## High-Risk Areas to Watch
- Race conditions during concurrent refresh requests.
- Replay attack handling when rotated token is reused.
- Cookie config mismatches across local/staging/prod.
- Legacy modules still verifying JWT with fallback secrets.

## Concrete File-Level Implementation Map (Next Step)

### Backend
- `apps/backend/src/app/features/auth/auth.controller.ts`
- `apps/backend/src/app/features/auth/auth.service.ts`
- `apps/backend/src/app/features/auth/auth.module.ts`
- `apps/backend/src/app/middlewares/auth.middleware.ts`
- `apps/backend/src/app/features/users/users.module.ts` (remove fallback)
- `apps/backend/src/main.ts` (cookie/CORS validation as needed)

### Frontend
- `apps/frontend/src/utils/api-client.ts`
- `apps/frontend/src/api-hooks/auth/useAuth.ts`
- `apps/frontend/src/components/login/Login.tsx`
- `apps/frontend/src/router/ProtectedRoute.tsx`
- `apps/frontend/src/router/PublicRoute.tsx`
- `apps/frontend/src/providers/ToastProvider.tsx` (keep dedupe behavior)

### Shared
- `packages/shared-utility/src/lib/types/auth.ts`
- `packages/shared-utility/src/lib/types/index.ts` (if exports change)

## Definition of Done
- Short-lived access tokens are transparently refreshed using secure rotating refresh cookies.
- Logout and logout-all reliably revoke sessions.
- Reused/rotated refresh token is rejected and handled safely.
- Frontend no longer forces re-login on first access-token expiry if refresh is valid.
- Auth implementation passes security checklist in `SECURITY-VAPT-STANDARDS.md`.
