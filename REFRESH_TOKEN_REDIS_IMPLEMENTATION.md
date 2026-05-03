# Redis-based Refresh Token Implementation (Code Snippets)

This file contains implementation-oriented snippets for the Redis approach described in `REFRESH_TOKEN_E2E_PLAN.md`.

## Backend (NestJS) - Core Concepts

### Token shapes
- **Access token**: JWT (short TTL), returned in JSON `{ access_token }`.
- **Refresh token**: opaque random string stored in `HttpOnly` cookie; server stores only `hash(refreshToken)`.

### Redis keys (summary)
- `auth:rt:<refreshHash>` → `{ userId, sessionId, familyId }` or session JSON (TTL = refresh TTL)
- `auth:sess:<sessionId>` → session JSON for one unique login session (TTL = refresh TTL)
- `auth:user:<userId>:sessions` → SET of sessionIds (no TTL; periodic prune)
- `auth:family:<familyId>:sessions` → optional SET of sessionIds for family-wide revocation
- `auth:rt-used:<refreshHash>` → replay marker (short TTL)
- `auth:lock:refresh:<sessionId>` → rotation lock (short TTL)

### Session rules
- Every successful login creates a new `sessionId`.
- Refresh rotation keeps the same `sessionId` and `familyId`; only the refresh token/hash changes.
- User-level sets are indexes, not the primary session record.

## Backend - Utilities

### Refresh token generation + hashing (Node)

```ts
import crypto from 'crypto';

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

// Use HMAC so hashes are not rainbow-table friendly
export function hashRefreshToken(token: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}
```

### Cookie helpers

```ts
import type { Response } from 'express';

export function setRefreshCookie(res: Response, token: string, opts: {
  secure: boolean;
  domain?: string;
  sameSite: 'lax' | 'strict' | 'none';
  maxAgeMs: number;
}) {
  res.cookie('refresh_token', token, {
    httpOnly: true,
    secure: opts.secure,
    sameSite: opts.sameSite,
    domain: opts.domain,
    path: '/auth', // keep cookie scope tight
    maxAge: opts.maxAgeMs,
  });
}

export function clearRefreshCookie(res: Response, opts: {
  secure: boolean;
  domain?: string;
  sameSite: 'lax' | 'strict' | 'none';
}) {
  res.clearCookie('refresh_token', {
    httpOnly: true,
    secure: opts.secure,
    sameSite: opts.sameSite,
    domain: opts.domain,
    path: '/auth',
  });
}
```

## Backend - Redis Session Service (Pseudo-code)

### Data type

```ts
export type RefreshSession = {
  userId: number;
  sessionId: string;      // uuid
  familyId: string;       // uuid
  rotationCounter: number;
  createdAt: string;      // ISO
  lastUsedAt?: string;    // ISO
  userAgent?: string;
  createdIp?: string;
  lastUsedIp?: string;
  status: 'active';
  refreshHash: string;    // stored server-side only (not returned to client)
};
```

### Create session (on login)

```ts
async function createSession(params: {
  userId: number;
  userAgent?: string;
  ip?: string;
  refreshTtlSeconds: number;
}): Promise<{ refreshToken: string; session: RefreshSession }> {
  const refreshToken = generateOpaqueToken(32);
  const refreshHash = hashRefreshToken(refreshToken, process.env.REFRESH_TOKEN_SECRET!);
  const sessionId = crypto.randomUUID();
  const familyId = crypto.randomUUID();

  const session: RefreshSession = {
    userId: params.userId,
    sessionId,
    familyId,
    rotationCounter: 0,
    createdAt: new Date().toISOString(),
    lastUsedAt: new Date().toISOString(),
    userAgent: params.userAgent,
    createdIp: params.ip,
    lastUsedIp: params.ip,
    status: 'active',
    refreshHash,
  };

  // MULTI/EXEC transaction recommended
  await redis
    .multi()
    .set(`auth:rt:${refreshHash}`, JSON.stringify(session), 'EX', params.refreshTtlSeconds)
    .set(`auth:sess:${sessionId}`, JSON.stringify(session), 'EX', params.refreshTtlSeconds)
    .sadd(`auth:user:${params.userId}:sessions`, sessionId)
    .sadd(`auth:family:${familyId}:sessions`, sessionId)
    .exec();

  return { refreshToken, session };
}
```

### Refresh + rotate (atomic, single-flight)

```ts
async function refreshAndRotate(params: {
  refreshToken: string;
  refreshTtlSeconds: number;
  replayMarkerSeconds: number; // e.g. 600
  ip?: string;
  userAgent?: string;
}): Promise<{ userId: number; sessionId: string; newRefreshToken: string }> {
  const oldHash = hashRefreshToken(params.refreshToken, process.env.REFRESH_TOKEN_SECRET!);

  // Quick replay marker check. In a stricter implementation, replay should revoke
  // the whole familyId before returning 401.
  const replayed = await redis.get(`auth:rt-used:${oldHash}`);
  if (replayed) throw new UnauthorizedError('Refresh token reuse detected');

  const raw = await redis.get(`auth:rt:${oldHash}`);
  if (!raw) throw new UnauthorizedError('Invalid session');
  const session = JSON.parse(raw) as RefreshSession;

  const lockKey = `auth:lock:refresh:${session.sessionId}`;
  const locked = await redis.set(lockKey, crypto.randomUUID(), 'NX', 'EX', 5);
  if (!locked) throw new ServiceUnavailableError('Refresh already in progress'); // caller can retry once

  try {
    const newRefreshToken = generateOpaqueToken(32);
    const newHash = hashRefreshToken(newRefreshToken, process.env.REFRESH_TOKEN_SECRET!);

    const updated: RefreshSession = {
      ...session,
      rotationCounter: (session.rotationCounter ?? 0) + 1,
      lastUsedAt: new Date().toISOString(),
      lastUsedIp: params.ip ?? session.lastUsedIp,
      userAgent: params.userAgent ?? session.userAgent,
      refreshHash: newHash,
    };

    // MULTI/EXEC: write new, mark old used, delete old
    await redis
      .multi()
      .set(`auth:rt:${newHash}`, JSON.stringify(updated), 'EX', params.refreshTtlSeconds)
      .set(`auth:sess:${session.sessionId}`, JSON.stringify(updated), 'EX', params.refreshTtlSeconds)
      .expire(`auth:family:${session.familyId}:sessions`, params.refreshTtlSeconds)
      .set(`auth:rt-used:${oldHash}`, '1', 'EX', params.replayMarkerSeconds)
      .del(`auth:rt:${oldHash}`)
      .exec();

    return { userId: session.userId, sessionId: session.sessionId, newRefreshToken };
  } finally {
    await redis.del(lockKey);
  }
}
```

### Logout (current session)

```ts
async function revokeSessionByCookie(refreshToken: string) {
  const hash = hashRefreshToken(refreshToken, process.env.REFRESH_TOKEN_SECRET!);
  const raw = await redis.get(`auth:rt:${hash}`);
  if (!raw) return;
  const session = JSON.parse(raw) as RefreshSession;

  await redis
    .multi()
    .del(`auth:rt:${hash}`)
    .del(`auth:sess:${session.sessionId}`)
    .srem(`auth:user:${session.userId}:sessions`, session.sessionId)
    .srem(`auth:family:${session.familyId}:sessions`, session.sessionId)
    .set(`auth:rt-used:${hash}`, '1', 'EX', 600)
    .exec();
}
```

### Logout-all (all sessions for user)

```ts
async function revokeAllUserSessions(userId: number) {
  const key = `auth:user:${userId}:sessions`;
  const sessionIds = await redis.smembers(key);

  const tx = redis.multi();
  for (const sid of sessionIds) {
    const raw = await redis.get(`auth:sess:${sid}`);
    if (!raw) continue;
    const sess = JSON.parse(raw) as RefreshSession;
    tx.del(`auth:sess:${sid}`);
    tx.del(`auth:rt:${sess.refreshHash}`);
    tx.set(`auth:rt-used:${sess.refreshHash}`, '1', 'EX', 600);
    tx.srem(key, sid);
    tx.srem(`auth:family:${sess.familyId}:sessions`, sid);
  }
  await tx.exec();
}
```

### Optional: revoke a whole family on replay

```ts
async function revokeFamily(familyId: string) {
  const key = `auth:family:${familyId}:sessions`;
  const sessionIds = await redis.smembers(key);
  const tx = redis.multi();

  for (const sid of sessionIds) {
    const raw = await redis.get(`auth:sess:${sid}`);
    if (!raw) continue;
    const sess = JSON.parse(raw) as RefreshSession;
    tx.del(`auth:sess:${sid}`);
    tx.del(`auth:rt:${sess.refreshHash}`);
    tx.set(`auth:rt-used:${sess.refreshHash}`, '1', 'EX', 600);
    tx.srem(`auth:user:${sess.userId}:sessions`, sid);
    tx.srem(key, sid);
  }

  await tx.exec();
}
```

## Backend - Controllers (Shape)

### `POST /auth/login`
- Authenticate credentials
- `createSession(...)`
- `setRefreshCookie(res, refreshToken, ...)`
- return `{ access_token, user }`

### `POST /auth/refresh`
- Read `refresh_token` cookie
- `refreshAndRotate(...)`
- `setRefreshCookie(res, newRefreshToken, ...)`
- return `{ access_token }`

### `POST /auth/logout`
- Read cookie, revoke session, clear cookie

## Frontend - Axios Refresh Interceptor (Pseudo-code)

```ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // needed for refresh cookie
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const res = await api.post<{ access_token: string }>('/auth/refresh');
  const token = res.data.access_token;
  localStorage.setItem('token', token); // or keep in memory if you refactor auth state
  return token;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const status = err?.response?.status;
    const original = err.config;
    if (!original || status !== 401) throw err;
    if (original.__retried) throw err;
    original.__retried = true;

    refreshPromise ??= refreshAccessToken().finally(() => { refreshPromise = null; });
    const token = await refreshPromise;
    original.headers.Authorization = `Bearer ${token}`;
    return api.request(original);
  }
);
```

## Redis Down / Failure Strategy

### Recommended default: fail refresh closed, keep access open
- If Redis is down, `/auth/refresh` should return `503` (or `401`) and **not** mint new tokens.
- Existing access tokens remain valid until they naturally expire (10-15m).
- Default recommendation: if login requires refresh-session creation, fail login closed too.
- Optional degraded mode: allow login to succeed with access token only and no refresh cookie/session.
- `logout` / `logout-all` should not claim server-side revocation succeeded if Redis persistence is unavailable.
- Frontend behavior:
  - if refresh returns `503`, show “Session service unavailable, please retry” and **do not** clear the access token immediately.
  - if access token expires and refresh still fails → force re-login.

### Optional: degrade by extending access TTL temporarily (not recommended)
- Avoid issuing longer access tokens when Redis is down; it weakens security and complicates auditing.

### Operational hardening
- Configure Redis client with:
  - short timeouts, bounded retries
  - circuit breaker: if Redis failures spike, stop attempting refresh for a short cooldown window
- Add health endpoints / metrics:
  - refresh success rate, refresh 5xx rate, Redis latency, lock contention
- Run Redis with persistence and HA if refresh availability is important (e.g., managed Redis with multi-AZ).

