# Final VAPT Findings

This document records the current VAPT findings in the same **problem → solution** format used by `docs/VAPT-issues-resolves.md`.

---

## OTP — Account Takeover via Missing Rate Limiting on Forgot Password OTP

### Status

Resolved.

The application already had Redis-backed rate limiting for **`POST /auth/login`**. This remediation adds equivalent protection for the forgot-password OTP endpoints:

- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Problem

The forgot password flow issues a six-digit OTP and validates it through **`POST /auth/reset-password`**.

During testing, the VAPT team was able to:

1. Request a password reset OTP for a registered email address.
2. Submit an incorrect OTP and receive **HTTP 400**.
3. Replay the same reset request through Burp Intruder.
4. Brute-force OTP values from **100000** to **999999**.
5. Eventually receive **HTTP 200**, which reset the victim account password.

The root cause is that failed OTP verification attempts are not counted or blocked. The OTP remains valid after wrong attempts, so an attacker can automate guesses until the correct six-digit value is found.

### Impact

- OTP brute force is possible.
- A valid user account can be taken over without access to the victim mailbox.
- Unauthorized password reset can expose application data and user functionality.
- Attack can be automated across known user emails.

### Previous Code Behavior

- `AuthService.forgotPassword` generates the OTP and stores it in Redis through `AuthOtpRedisService.setPasswordResetOtp`.
- `AuthService.resetPassword` calls `AuthOtpRedisService.consumePasswordResetOtp`.
- `consumePasswordResetOtp` currently checks whether the submitted OTP equals the stored OTP.
- On wrong OTP, it returns `false`, but no failed-attempt counter, lockout, delay, or OTP invalidation is applied.

Relevant files:

- `apps/backend/src/app/features/auth/auth.controller.ts`
- `apps/backend/src/app/features/auth/auth.service.ts`
- `apps/backend/src/app/features/auth/auth-otp-redis.service.ts`
- `apps/backend/src/app/features/auth/auth.config.ts`

### Solution

Implemented Redis-backed rate limiting and lockout for password reset OTP verification.

Implemented behavior:

1. Track failed OTP attempts per normalized email for the password reset flow.
2. Allow a small fixed number of failed attempts, default **3**.
3. After the threshold is reached:
   - reject further reset attempts with **HTTP 429**,
   - invalidate the active password-reset OTP,
   - require the user to request a new OTP after the lockout period.
4. Expire the failed-attempt counter with the same TTL as the OTP.
5. Delete the attempt counter after successful OTP consumption.
6. Rate-limit **`POST /auth/forgot-password`** as a second layer so the same user/email cannot request another OTP within the 15-minute window.
7. Expire password-reset OTPs after **15 minutes**; a correct OTP submitted after expiry is rejected.

Configuration:

- `AUTH_OTP_TTL_SECONDS=900`
- `AUTH_OTP_MAX_ATTEMPTS=3`
- `AUTH_OTP_LOCK_SECONDS=900`
- `AUTH_FORGOT_PASSWORD_RATE_LIMIT_MAX=1`
- `AUTH_FORGOT_PASSWORD_RATE_LIMIT_WINDOW_SECONDS=900`

Expected result:

- A second forgot-password request for the same email within 15 minutes returns **429 Too many password reset requests**.
- Wrong OTP attempts 1-2 return **400 Invalid or expired OTP**.
- Attempt 3 locks or invalidates the reset flow.
- Further attempts return **429 Too many invalid attempts. Request a new code.**
- Burp Intruder brute force no longer reaches a successful **200 OK** response.

### Implementation References

- `apps/backend/src/app/features/auth/auth.config.ts` — OTP attempt, lockout, and forgot-password throttle config readers.
- `apps/backend/src/app/features/auth/auth-otp-redis.service.ts` — Redis counters, lockout key, OTP invalidation, forgot-password request throttle.
- `apps/backend/src/app/features/auth/auth.service.ts` — maps locked OTP state to **HTTP 429**.
- `apps/backend/src/app/features/auth/auth.controller.ts` — passes request metadata to forgot-password throttling.
- `apps/backend/src/app/features/auth/auth-otp-redis.service.spec.ts` — regression tests for OTP lockout and forgot-password throttling.
- `apps/backend/.env.example` — documented deployment variables.

### References

- OWASP Forgot Password Cheat Sheet
- OWASP Authentication Cheat Sheet
