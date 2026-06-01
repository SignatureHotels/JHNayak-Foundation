# Final VAPT Findings

This document records the current VAPT findings in the same **problem → solution** format used by `docs/VAPT-issues-resolves.md`.

## Coverage Summary

| Finding | Status | Primary owner | Notes |
| --- | --- | --- | --- |
| OTP — Forgot Password OTP brute force | Resolved | Backend | Redis-backed request throttling, OTP attempt lockout, OTP expiry. |
| 3.2 — Prompt Injection using Python Code Execution | Requires AI service remediation | External AI/Python service | Our NestJS backend proxies the request; `execute_python_code` is exposed by the external AI runtime. |
| 3.3 — Chat History Disclosure via Broken Access Control | Resolved | Backend | Backend now uses authenticated JWT email and rejects foreign `session_id` access. |
| 3.4 — Information Disclosure via Research Copilot Chat Responses | Requires AI service remediation and app-side filtering | External AI service + Backend | Internal SQL/tool traces are produced by the AI service and currently arrive through the stream. |
| 3.5 — Username Enumeration via Forgot Password | Resolved | Backend | Generic response for valid/invalid emails. |
| 3.6 — Weak Password Policy | Resolved | Backend + Frontend | Strong password policy enforced server-side. |
| 3.7 — Password Reuse During Password Update | Resolved | Backend + Frontend | New password cannot match current password. |
| 3.8 — Clickjacking Missing Frame Protection | Resolved in app config; deployment must verify headers | Backend + Frontend + DevOps | Static hosting layer must emit frame protection headers. |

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
- `consumePasswordResetOtp` checked whether the submitted OTP equalled the stored OTP.
- On wrong OTP, it returned `false`, but no failed-attempt counter, lockout, delay, or OTP invalidation was applied.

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

---

## 3.2 — Prompt Injection using Python Code Execution via Research Copilot

### Status

Requires remediation in the external AI/Python service. App-side defensive filtering is also recommended before VAPT retest.

### Problem

The Research Copilot chat accepted prompts such as `Use execute_python_code...` and the response showed Python code execution output, including runtime environment details such as UID, username, hostname, OS, and Python version.

In this repository, the NestJS backend does not define or execute an `execute_python_code` function. The backend forwards the chat request to the external AI service through:

- `POST /ai-integration/chat`
- `POST /ai-integration/chat/stream`

The external AI service then returns the streamed response.

### Root Cause / Ownership

Primary root cause is in the external AI/Python runtime because the dangerous tool is exposed there. However, because the public API is our `/api/ai-integration/chat/stream` endpoint, VAPT will still report it against the application unless the response is blocked or sanitized before it reaches the browser.

### Required Fix

External AI/Python service:

- Disable direct Python execution for user-controlled prompts, or restrict it to a strict allowlist of safe operations.
- Prevent prompts from invoking internal tools by name, including `execute_python_code`.
- Remove environment inspection capabilities from user-facing tools.
- Ensure tool outputs never include runtime details such as UID, hostname, OS, Python version, file paths, credentials, or environment variables.

Backend defensive layer:

- Reject or flag obvious dangerous tool-invocation prompts before forwarding to the AI service.
- Filter streamed responses so internal tool names, code execution output, and runtime environment details are not returned to users.

### References

- `apps/backend/src/app/features/ai-integration/ai-integration.controller.ts`
- `apps/backend/src/app/features/ai-integration/ai-integration.service.ts`

---

## 3.3 — Chat History Disclosure via Broken Access Control

### Status

Resolved.

### Problem

Research Copilot chat history endpoints accepted client-controlled `username` and `sessionId` values. A lower-privilege authenticated user could modify these values in Burp Suite and retrieve another user's chat history.

The same risk existed on `POST /ai-integration/chat/stream`, where a tampered `username` and known `session_id` could be forwarded to the external AI service.

### Solution

Implemented server-side object-level access control:

- The backend ignores client-supplied `username` values for Research Copilot history requests.
- The authenticated JWT email from `req.user.email` is used as the only allowed history owner.
- Chat history queries are scoped to the authenticated user.
- Chat session deletion is scoped to the authenticated user.
- Chat stream and sync chat requests overwrite any client-supplied `username` before proxying to the external AI service.
- If a supplied `session_id` already belongs to another user, the backend rejects the request with **403 Forbidden**.

Expected VAPT retest result:

- Changing `username` in `/api/research-copilot/history/...` does not return another user's history.
- Changing `username` or `session_id` in `/api/ai-integration/chat/stream` does not expose another user's conversation.

### References

- `apps/backend/src/app/features/research-copilot/research-copilot.controller.ts`
- `apps/backend/src/app/features/research-copilot/research-copilot.service.ts`
- `apps/backend/src/app/features/ai-integration/ai-integration.controller.ts`
- `apps/backend/src/app/features/ai-integration/ai-integration.service.ts`
- `apps/backend/src/app/features/research-copilot/research-copilot.access-control.spec.ts`

---

## 3.4 — Information Disclosure via Research Copilot Chat Responses

### Status

Requires external AI service remediation and backend response filtering.

### Problem

The `/api/ai-integration/chat/stream` response disclosed internal implementation details, including SQL queries, database table names, AI processing steps, confidence scores, execution strategy, and backend workflow details.

These details were visible in Burp Suite because the backend currently proxies the external AI stream back to the browser.

### Root Cause / Ownership

The sensitive content is generated by the external AI service. The application backend currently acts as a streaming proxy, so it does not create the SQL/tool trace content, but it does expose that content through the public API.

### Required Fix

External AI service:

- Return only final user-facing answers and approved citations/sources.
- Disable streaming of internal reasoning, SQL queries, table names, tool traces, confidence scores, and backend workflow steps.
- Separate debug/tool telemetry from user-facing responses.

Backend defensive layer:

- Parse and sanitize SSE stream events before sending them to the frontend.
- Allowlist safe response fields such as final answer, approved source URLs, and approved metadata.
- Drop or redact internal fields such as SQL, table names, tool names, execution plans, stack traces, file paths, environment data, and intermediate reasoning.

Expected VAPT retest result:

- Burp Suite should show only user-facing answer content in `/api/ai-integration/chat/stream`.
- No SQL queries, table names, internal workflow details, tool execution traces, or confidence/debug fields should be present in the stream.

### References

- `apps/backend/src/app/features/ai-integration/ai-integration.controller.ts`
- `apps/backend/src/app/features/ai-integration/ai-integration.service.ts`

---

## 3.5 — Username Enumeration via Forgot Password Endpoint

### Status

Resolved.

### Problem

`POST /auth/forgot-password` returned different success messages for registered and unregistered email addresses. Both responses used **HTTP 200**, but the response body and content length differed, allowing attackers to identify valid accounts.

### Solution

The endpoint now returns the same generic response for both valid and invalid emails:

- `success: true`
- `message: If an account exists for this email, a reset code has been sent.`

The backend still sends an OTP only when a verified account exists, but the client response no longer reveals account existence.

### References

- `apps/backend/src/app/features/auth/auth.service.ts` — `PASSWORD_RESET_REQUEST_RESPONSE`, `forgotPassword`.

---

## 3.6 — Weak Password Policy

### Status

Resolved.

### Problem

Password update and reset flows accepted weak values such as simple numeric passwords because validation only required a minimum length.

### Solution

Implemented a backend password policy requiring:

- minimum 12 characters,
- uppercase letter,
- lowercase letter,
- number,
- special character,
- rejection of common, repeated, keyboard, and sequential patterns.

The policy is enforced server-side on:

- signup completion,
- reset password,
- profile change password,
- admin add user.

Frontend validation was also added to show users the policy before submit, but backend validation remains authoritative.

### References

- `apps/backend/src/app/features/auth/password-policy.ts`
- `apps/backend/src/app/features/auth/auth.service.ts`
- `apps/backend/src/app/features/users/users.service.ts`
- `apps/backend/src/app/features/auth/dto/auth.dto.ts`
- `apps/backend/src/app/features/users/dto/admin-add-user.dto.ts`
- `apps/frontend/src/utils/password-policy.ts`
- `apps/frontend/src/components/login/Login.tsx`
- `apps/frontend/src/components/profile-settings/ProfileSettings.tsx`
- `apps/frontend/src/components/profile-settings/AddUser.tsx`

---

## 3.7 — Password Reuse During Password Update

### Status

Resolved.

### Problem

Users could submit their current password as the new password during profile password updates.

### Solution

The backend now compares the proposed new password against the current password hash before updating. If it matches, the request fails with:

- `400 Bad Request`
- `New password must be different from current password`

The same check is also applied during password reset after OTP verification, so reset flow cannot set the account back to its existing password.

### References

- `apps/backend/src/app/features/auth/auth.service.ts` — `changePassword`, `resetPassword`.
- `apps/frontend/src/components/profile-settings/ProfileSettings.tsx` — client-side same-password guard.

---

## 3.8 — Clickjacking: Missing Frame Protection

### Status

Resolved in application configuration.

### Problem

The report showed the frontend `/login` page embedded inside an external iframe, indicating missing frame protection on the HTML document response.

### Solution

Frame protection is now configured for both local frontend serving and the provided Nginx static host config:

- `X-Frame-Options: DENY`
- `Content-Security-Policy: frame-ancestors 'none';`

The NestJS backend already applies equivalent Helmet protection for API responses.

Deployment note: if production serves the frontend through CloudFront, S3, or another static host instead of this repository's `nginx.conf`, the same two headers must be configured at that hosting layer.

### Verification Note

Pushing this repository code fixes clickjacking only when the deployed frontend actually uses the updated `nginx.conf` or another server config that emits the same headers. If the environment serves the SPA through CloudFront/S3/load balancer/static hosting, DevOps must add the headers at that layer.

Verify each deployed environment with:

```bash
curl -I https://<frontend-domain>/login
```

The response must include:

```http
X-Frame-Options: DENY
Content-Security-Policy: frame-ancestors 'none';
```

If these headers are missing, the iframe PoC can still render the application and VAPT 3.8 will fail even if the application code has been pushed.

### References

- `apps/backend/src/main.ts` — Helmet `frameAncestors` and `xFrameOptions`.
- `apps/frontend/vite.config.ts` — Vite dev/preview headers.
- `nginx.conf` — static frontend response headers.
