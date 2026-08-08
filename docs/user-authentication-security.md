# User authentication & security

This document describes **self-service authentication** (sign-up, login, forgot / reset password) and **admin user lifecycle** (create, partial update, delete): validation, secrets, OTP, email behavior, and primary code locations. It replaces the former `docs/signup-auth-flow.md` and `docs/admin-patch-user.md`.

---

## Contents

- [1. Public authentication](#1-public-authentication)
  - [1.1 Sign-up: request shapes and flow](#11-sign-up-request-shapes-and-flow)
  - [1.2 Sign-up: requirements checklist](#12-sign-up-requirements-checklist)
  - [1.3 Login: requirements checklist](#13-login-requirements-checklist)
  - [1.4 Forgot password & reset password](#14-forgot-password--reset-password)
- [2. Admin user management](#2-admin-user-management)
  - [2.1 Admin add user (POST)](#21-admin-add-user-post)
  - [2.2 Admin patch user (PATCH)](#22-admin-patch-user-patch)
  - [2.3 Admin delete user (DELETE)](#23-admin-delete-user-delete)
- [3. File index](#3-file-index)
- [4. Summary](#4-summary)

---

## 1. Public authentication

### 1.1 Sign-up: request shapes and flow

| Step     | Route                        | Nest DTO            | Client type (`shared-utility`) |
| -------- | ---------------------------- | ------------------- | ------------------------------ |
| Init     | `POST /auth/signup-init`     | `SignupInitDto`     | `SignupInitRequest`            |
| Complete | `POST /auth/signup-complete` | `SignupCompleteDto` | `SignupCompleteRequest`        |

- **Init** persists the user row early with **`email_verified = false`** and a non-login placeholder password, stores the OTP in **Redis**, and emails the OTP.
- **Complete** loads the pending row by **email**, checks the OTP via **Redis only**, hashes the real password, then **`UPDATE`** sets `password` and **`email_verified = true`**.

Neither step returns a full **user** object to drive creation from the client; the server owns identity after init.

---

### 1.2 Sign-up: requirements checklist

#### 1. Double body DTO

**Status:** Satisfied for the live API; one legacy type remains

**Details:**

- The API uses **two** bodies by design: **`SignupInitDto`** (email, first_name, last_name) and **`SignupCompleteDto`** (email, otp, password). That is a **split** flow, not the same contract duplicated.
- **`SignupRequest`** in `packages/shared-utility/src/lib/types/auth.ts` is **deprecated**; use **`SignupInitRequest`** + **`SignupCompleteRequest`**.

**Locations:** `apps/backend/src/app/features/auth/dto/auth.dto.ts`; `packages/shared-utility/src/lib/types/auth.ts`.

#### 2. Domain validation in a common place

**Status:** Satisfied

**Details:** **`assertAllowedSignupEmailDomain`** / **`getAllowedSignupEmailDomains`** in `apps/backend/src/app/features/auth/auth.config.ts` at the start of **`initiateSignup`**.

**Location:** `auth.service.ts` → `initiateSignup`.

#### 3. Wrong local OTP store

**Status:** Satisfied for current login UI

**Details:** Sign-up OTP is **React state** only in `Login.tsx`. No `localStorage` / `sessionStorage` OTP persistence.

**Guideline:** Do not store OTPs in browser storage; **Redis** holds the code + **TTL**; **DB** holds pending identity only.

#### 4. OTP validation with Redis only

**Status:** Satisfied

**Details:** **`AuthOtpRedisService.consumeSignupOtp`** reads, compares, and deletes the OTP in Redis (one-time use). DB only asserts a **pending** row (`email_verified = false`); the OTP secret is **not** in Postgres.

**Location:** `apps/backend/src/app/features/auth/auth-otp-redis.service.ts`.

#### 5. Password hashing with error handling

**Status:** Satisfied

**Details:** Sign-up placeholder (init) and final password (complete) use **`hashPasswordForStorage`** (`password-hash.ts`). **`SignupCompleteDto.password`** requires at least **8** characters. Login / some other paths may still use `bcrypt` directly where not migrated.

**Location:** `auth.service.ts` — `initiateSignup`, `completeSignup`.

#### 6. Unverified user on init; verify after OTP

**Status:** Satisfied

**Details:**

- **Init:** **`INSERT`** with **`email_verified = false`** and placeholder hash; response **`{ success, message }`**.
- **Complete:** Client sends **`email`, `otp`, `password`** only; server **`UPDATE`** password + **`email_verified = true`**. Names are not re-sent.

**Frontend:** `Login.tsx` — init `{ email, first_name, last_name }`; complete `{ email, otp, password }`.

#### 7. Redis TTL for OTP lifetime

**Status:** Satisfied

**Details:** **`SET ... EX <ttl>`** via **`getAuthOtpTtlSeconds`**. Redis holds **value + TTL** until consumed or expired; DB does not store the OTP.

**Location:** `auth-otp-redis.service.ts` — `setSignupOtp`, `consumeSignupOtp`.

---

### 1.3 Login: requirements checklist

**Route:** `POST /auth/login` · **DTO:** `LoginDto` · **Client:** `LoginRequest`.

#### 1. Double DTO (mirrored typings)

**Status:** Acknowledged — one HTTP body; **`LoginDto`** validates on server; **`LoginRequest`** types the client.

**Locations:** `auth.dto.ts` — `LoginDto`; `packages/shared-utility/src/lib/types/auth.ts` — `LoginRequest`.

#### 2. Input sanitization

**Status:** Satisfied

**Details:** **`LoginDto`** — **`@Transform`**: trim + lower email, trim password; **`@IsEmail`**, **`@IsString`**, lengths.

**Location:** `auth.dto.ts`.

#### 3. No user enumeration via login responses

**Status:** Satisfied

| Condition                           | HTTP    | Exception               | Message                   |
| ----------------------------------- | ------- | ----------------------- | ------------------------- |
| No **verified** user for that email | **401** | `UnauthorizedException` | **`Invalid credentials`** |
| User exists, **password** wrong     | **401** | `UnauthorizedException` | **`Invalid credentials`** |

**Rationale:** Identical status and message prevent callers from inferring whether an email is registered.

**Location:** `auth.service.ts` — `login` (query uses `email_verified = true`).

#### 4. Login rate limiting

**Status:** Satisfied

**Details:** **`LoginRateLimitService`** applies a Redis-backed failed-login limit keyed by hashed **email + IP**. Defaults are **5 failures / 300 seconds**, configurable via **`AUTH_LOGIN_RATE_LIMIT_MAX_ATTEMPTS`** and **`AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS`**. Unknown verified user and wrong password both count as failures; successful login resets the key.

**Location:** `login-rate-limit.service.ts`; `auth.service.ts` — `login`.

---

### 1.4 Forgot password & reset password

| Step               | Route                        | Nest DTO            | Client type (`shared-utility`) |
| ------------------ | ---------------------------- | ------------------- | ------------------------------ |
| Request OTP        | `POST /auth/forgot-password` | `ForgotPasswordDto` | `ForgotPasswordRequest`        |
| Apply new password | `POST /auth/reset-password`  | `ResetPasswordDto`  | `ResetPasswordRequest`         |

**Controller:** `auth.controller.ts` — `forgotPassword`, `resetPassword`. **Service:** `auth.service.ts` — `forgotPassword`, `resetPassword`.

#### Flow (short)

1. **Forgot:** Normalize email → **`SELECT`** a row only if **`email_verified = true`**. If none, return **`{ success: true, message: 'If email exists, OTP sent' }`** (same success shape as when mail is queued) to reduce **email enumeration**. If a user exists, generate OTP → **`AuthOtpRedisService.setPasswordResetOtp`** (Redis key prefix **`auth:otp:pwreset:`**, TTL from **`getAuthOtpTtlSeconds`**) → **`MailService.queueUserEmail`** (non-blocking; same microtask pattern as admin notifications).
2. **Reset:** Normalize email → **`consumePasswordResetOtp`** (read, compare, delete in Redis; one-time) → **`hashPasswordForStorage`** for **`newPassword`** → **`UPDATE … SET password = … WHERE LOWER(email) = $normalized AND email_verified = true RETURNING user_id`**. If **`RETURNING`** is empty, **400** with a message to request a new code (OTP was already consumed).

#### Requirements checklist

| #   | Topic                                   | Status | Location / notes                                                                                                                                                                                                                  |
| --- | --------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | DTO validation + transforms             | OK     | `ForgotPasswordDto` / `ResetPasswordDto` in `auth.dto.ts` — email trim+lower; reset: **`@MinLength(8)`** on **`newPassword`**.                                                                                                    |
| 2   | OTP only in Redis                       | OK     | `setPasswordResetOtp`, `consumePasswordResetOtp` in `auth-otp-redis.service.ts`.                                                                                                                                                  |
| 3   | Verified users only for OTP issue       | OK     | Forgot path **`SELECT`** requires **`email_verified = true`**.                                                                                                                                                                    |
| 4   | Non-blocking reset email                | OK     | **`queueUserEmail`** in **`forgotPassword`** (not **`await sendUserEmail`**). Background failures are logged in **`mail.service.ts`**; user may use forgot again (new OTP overwrites the key).                                    |
| 5   | Centralized password hashing on reset   | OK     | **`hashPasswordForStorage`** in **`resetPassword`**.                                                                                                                                                                              |
| 6   | DB update scoped + verified side-effect | OK     | Reset **`UPDATE`** requires **`email_verified = true`** and checks **`RETURNING`** so a consumed OTP does not yield success if no row updated.                                                                                    |
| 7   | Client UX                               | OK     | `Login.tsx` — modes **`forgot`** / **`otp`**; **`useForgotPassword`** / **`useResetPassword`** in `useAuth.ts`; OTP and password in component state only (not browser storage); client-side **≥ 8** character hint before submit. |

**Note:** Sign-up init still uses **`await sendUserEmail`** with rollback on failure; forgot password intentionally uses **`queueUserEmail`** only, as documented above.

---

## 2. File index

| Concern                                      | Path                                                                                    |
| -------------------------------------------- | --------------------------------------------------------------------------------------- |
| Auth HTTP (signup, login, forgot / reset, …) | `apps/backend/src/app/features/auth/auth.controller.ts`                                 |
| Auth logic                                   | `apps/backend/src/app/features/auth/auth.service.ts`                                    |
| Auth DTOs                                    | `apps/backend/src/app/features/auth/dto/auth.dto.ts`                                    |
| OTP (Redis)                                  | `apps/backend/src/app/features/auth/auth-otp-redis.service.ts`                          |
| Domain + OTP TTL                             | `apps/backend/src/app/features/auth/auth.config.ts`                                     |
| Password hashing                             | `apps/backend/src/app/features/auth/password-hash.ts`                                   |
| Mail queue                                   | `apps/backend/src/app/mail/mail.service.ts`                                             |
| Shared auth types                            | `packages/shared-utility/src/lib/types/auth.ts`                                         |
| Auth client hooks                            | `apps/frontend/src/api-hooks/auth/useAuth.ts`                                           |
| Login, signup, forgot / reset UI             | `apps/frontend/src/components/login/Login.tsx`                                          |

---

## 3. Summary

**Sign-up:** Two-step DTOs by design; domain in `auth.config`; OTP only in Redis + TTL; pending user in DB; `hashPasswordForStorage` for passwords; deprecated `SignupRequest` unused for API wiring.

**Login:** `LoginDto` sanitization; **401** `Invalid credentials` for both unknown verified user and wrong password (anti-enumeration).

**Change password:** Requires the current password and a new password of at least **8** characters; sends a password-changed notification email.

**Forgot / reset:** Generic response when email unknown; Redis password-reset OTP + TTL; **`queueUserEmail`** on forgot; **`consumePasswordResetOtp`** then **`hashPasswordForStorage`** and verified-only **`UPDATE`** with **`RETURNING`** check; reset password min length **8** on DTO and client.

**Admin ADD:** Validated DTO, domain + hash + markets, transactional insert, `queueUserEmail`, no default-portfolio clone on add.

**Admin PATCH:** Delta PATCH, validated/sanitized DTO, domain + optional duplicate read, `hashPasswordForStorage` when password changes, `queueUserEmail`, no self–role change (`role` omitted or use another admin).

**Admin DELETE:** Single transaction, no inner try/catch in user tx, portfolio cleanup propagates errors, post-commit `queueUserEmail` with clear permanent-deletion copy.
