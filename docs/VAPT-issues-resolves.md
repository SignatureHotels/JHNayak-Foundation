# VAPT findings — resolution log

This document records **how each reported finding was addressed** in code or configuration, so reviewers can map **VAPT item → problem → fix** without reading the full codebase.

**Senior / peer checklist (internal):** Items raised under **F1** (admin role PATCH), **F3** (portfolio IDOR on `:userId`), and **F4** (mutating routes + ownership) were re-checked against the codebase. **F1** and **F3** match the described fixes (controller passes acting admin `sub`; portfolio user routes use **`assertPortfolioUserIdAccess`**). **F4** includes **`POST /portfolio/ingest`** portfolio ownership when **`portfolio_id`** is supplied (**`PortfolioService.ensurePortfolioIngestionAccess`** → **`assertPortfolioWriteAllowed`**), in addition to identity from **`req.user.email`** (body `requested_by` is not trusted).

| ID  | Title (short)                                                 | Status   |
| --- | ------------------------------------------------------------- | -------- |
| F1  | Improper validation on user update                            | Resolved |
| F2  | No rate limiting on login                                     | Resolved |
| F3  | IDOR: cross-user portfolio access                             | Resolved |
| F4  | Unauthenticated / weakly guarded mutating APIs                | Resolved |
| F6  | Unauthenticated file upload / mail share-report relay         | Resolved |
| F7  | 500 on malformed login body (`{}`)                            | Resolved |
| F9  | Login anti–user enumeration (informational)                   | Resolved |
| F10 | JWT `alg:none` / signature tampering rejected (informational) | Resolved |

Update this table and add a new section when a finding is fixed or partially fixed.

---

## F1 — RESOLVED

### Problem (as reported)

- Admin **user update** accepted **`role`** (and related fields) without a strict allowlist, so arbitrary strings (e.g. `superadmin`) could be persisted.
- JWTs then carried that role string; **admin guards** expect a fixed value (e.g. `admin`), so accounts could be **locked out of admin APIs** until the database was corrected.
- Risk extended to **self-modification** of role (demote or corrupt own account through the same endpoint).

### Solution (implemented)

1. **Strict role allowlist (DTO)**

   - **`AdminPatchUserDto`** (`apps/backend/src/app/features/users/dto/admin-patch-user.dto.ts`) validates optional **`role`** with **`@IsIn([...ADMIN_ADD_USER_ROLES])`**, where **`ADMIN_ADD_USER_ROLES`** is defined alongside admin add user as **`['admin', 'country head']`**.
   - Invalid values are rejected by **`ValidationPipe`** before any **`UPDATE`**.

2. **Delta PATCH instead of full PUT**

   - User admin update is **`PATCH /users/:userId`** with **`AdminPatchUserDto`**, not an unconstrained PUT body. (Deploy and API docs should match this contract.)

3. **No self–role change via PATCH**
   - **`UsersService.adminPatchUser(userId, dto, actingAdminUserId)`** throws **`BadRequestException`** if **`userId === actingAdminUserId`** and the body includes **`role`**.
   - Admins can still patch **their own** name, email, password, and markets; **another admin** must change their **role**.

**Senior checklist alignment:** `UsersController.adminPatchUser` calls **`verifyAdminToken`**, passes **`admin.sub`** as **`actingAdminUserId`**, and invalid **`role`** strings fail **`ValidationPipe`** on **`AdminPatchUserDto`** (**HTTP 400**) before the service runs.

### References

- Controller: `apps/backend/src/app/features/users/users.controller.ts` — passes **`admin.sub`** into **`adminPatchUser`**.
- Service guard: `apps/backend/src/app/features/users/users.service.ts` — early check before load/update.
- Broader auth/user security notes: `docs/user-authentication-security.md` (Admin PATCH checklist, row **11**).

---

## F2 — RESOLVED

### Problem (as reported)

- **`POST /auth/login`** had no server-side brute-force protection, so repeated credential attempts could be made without a per-identity throttle.

### Solution (implemented)

1. **Redis-backed login failure limiter**

   - **`LoginRateLimitService`** stores failed login counts in Redis using a hashed **email + IP** key.
   - Defaults: **5 failed attempts** per **300 seconds**.
   - Configurable with:
     - **`AUTH_LOGIN_RATE_LIMIT_MAX_ATTEMPTS`**
     - **`AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS`**

2. **No enumeration leak**

   - **`AuthService.login`** checks the limiter before the user lookup.
   - Both **unknown verified user** and **wrong password** call **`recordFailure`** and still return the same **`401 Invalid credentials`** until the limit is exceeded.
   - Successful login calls **`reset`** for that email/IP key.

3. **Limit response**
   - Once the key reaches the configured threshold, login returns **HTTP 429** with **`Too many login attempts. Please try again later.`**

### References

- `apps/backend/src/app/features/auth/login-rate-limit.service.ts` — Redis-backed limiter.
- `apps/backend/src/app/features/auth/auth.service.ts` — **`assertAllowed`**, **`recordFailure`**, and **`reset`** around login.
- `apps/backend/src/app/features/auth/auth.config.ts` — configurable thresholds.

---

## F3 — RESOLVED

### Problem (as reported)

- **`GET /portfolio/user/:userId`** (and similar) trusted the path **`userId`** without tying it to the authenticated principal.
- Any user with a valid JWT could pass **another account’s** numeric id and receive **that user’s** portfolio payloads (enumeration risk).

### Solution (implemented)

- **`PortfolioController.assertPortfolioUserIdAccess`**: before running the service, require **`Number(JWT.sub) === userId`** **or** **`JWT.role === 'admin'`**; otherwise **`403 Forbidden`** with a clear message.
- Applied to every route that takes a **`:userId`** path segment used as the data subject:
  - **`GET portfolio/user/:userId`**
  - **`GET portfolio/active-markets/:userId`**
  - **`GET portfolio/global-watchlist/:userId`**
  - **`PUT portfolio/stocks-action-global/:userId/:stockId`**
  - **`PUT portfolio/stocks-priority-global/:userId/:stockId`**
- **`AuthMiddleware`** payload typing extended to include optional **`role`** (JWT already carried it; used for the admin bypass).

**Senior checklist alignment:** Non-admin callers receive **HTTP 403** when **`:userId` ≠ `JWT.sub`** on the routes listed above; **`admin`** may access another user’s scope (exact role string **`admin`** on the JWT).

### References

- `apps/backend/src/app/features/portfolio/portfolio.controller.ts` — **`assertPortfolioUserIdAccess`**.
- `apps/backend/src/app/middlewares/auth.middleware.ts` — **`JwtPayload`** includes **`role`**.

**Note:** Mutating **`portfolioId`** routes now enforce **owner or `admin`** (and **admin-only** delete of shared portfolio id **4**, system-wide stock actions/deletes, and admin-only **`DELETE /portfolio/cache/flush`** — currently a no-op). See **F4**.

---

## F4 — RESOLVED

### Problem (as reported)

- Pentesters looked for **`@UseGuards(JwtAuthGuard)`** on state-changing routes and listed **unauthenticated** risk for: portfolio cache flush, ingest, portfolio create/delete, stock mutations, system-wide stock updates, mail share-report, etc.

### Solution (implemented)

1. **Existing global JWT**

   - **`AuthMiddleware`** (`app.module.ts`) still applies to **all routes** except **`/auth/*`** and **`/healthz`** — anonymous callers get **401** without a Bearer token.

2. **Explicit controller auth (`requireAuthUser`)**

   - **`PortfolioController.requireAuthUser`** throws **`401`** if **`req.user.sub`** is missing (defense in depth + clearer audit than middleware alone).

3. **Portfolio authorization (service)**

   - **`assertPortfolioWriteAllowed`**: non–shared portfolios — **owner `user_id` matches JWT `sub`** or caller is **`admin`**. Shared default portfolio (**id `4`**) — any authenticated user may mutate rows (same boundary as read-only identifier endpoints); **delete** portfolio **`4`** is **`admin` only**.
   - Applied to: **quantity**, **stock action**, **priority**, **edit portfolio**, **add stocks**, **delete portfolio** (with shared-portfolio rule above).

4. **User-scoped mutating routes (controller)**

   - **`PUT .../stocks-action-global/:userId/:stockId`** and **`PUT .../stocks-priority-global/:userId/:stockId`** call **`assertPortfolioUserIdAccess`** before the service (same **own `userId` or `admin`** rule as **F3**).

5. **High-privilege operations**

   - **`DELETE /portfolio/cache/flush`**: **`admin` only** + **`requireAuthUser`**; **`PortfolioService.flushCache()`** logs completion and is a **no-op** today (in-memory portfolio cache was removed; endpoint retained as an admin-only hook if a cache layer is added later).
   - **`PUT .../stocks-action-system-wide/:stockId`**: **`admin` only** + **`requireAuthUser`** (in addition to existing system-wide delete guard).
   - **`DELETE .../stocks-system-wide/:stockId`**: unchanged **`admin`** rule, now preceded by **`requireAuthUser`**.

6. **Ingestion**

   - **`POST /portfolio/ingest`**: requires authenticated user with **JWT `email`** for downstream **`requested_by`**; **`body.requested_by` is not** used as identity (prevents spoofing).
   - When **`body.portfolio_id`** is present, **`PortfolioController`** calls **`PortfolioService.ensurePortfolioIngestionAccess`** (delegates to **`assertPortfolioWriteAllowed`**) so only **owner / shared-portfolio rules / `admin`** can trigger ingestion for that portfolio (**HTTP 403** otherwise). Omitted **`portfolio_id`** keeps prior behavior (no portfolio-scoped check).

7. **Mail**

   - **`POST /mail/share-report`**: requires **`req.user.sub`** (**401** if missing).

8. **Misc**
   - **`POST /portfolio/check-existence`**: requires **`requireAuthUser`**.

**Senior checklist alignment:** System-wide mutations are **admin-only**; **`portfolioId`** mutations use **`assertPortfolioWriteAllowed`** in the service; **`userId`** global mutations use **`assertPortfolioUserIdAccess`** in the controller; **`POST /portfolio/ingest`** ties **`portfolio_id`** to the same write rules when provided.

### References

- `apps/backend/src/app/features/portfolio/portfolio.controller.ts` — **`requireAuthUser`**, **`assertPortfolioUserIdAccess`**, **`flushCache`**, **`updatePortfolioStockActionSystemWide`**, ingest (with **`ensurePortfolioIngestionAccess`** when **`portfolio_id`** is set), mutating portfolio handlers.
- `apps/backend/src/app/features/portfolio/portfolio.service.ts` — **`assertPortfolioWriteAllowed`**, **`ensurePortfolioIngestionAccess`**, **`flushCache`**, **`deletePortfolio`**, **`updatePortfolio`**, **`addStocksToPortfolio`**, stock mutation methods.
- `apps/backend/src/app/mail/mail.controller.ts` — **`shareReport`** auth check.
- `apps/backend/src/app/middlewares/auth.middleware.ts` — global JWT attachment.

---

## F6 — RESOLVED

### Problem (as reported)

- **`POST /mail/share-report`** accepted multipart uploads and queued email to an arbitrary **`to`** address **without** requiring authentication, enabling **SMTP relay abuse** and unconstrained **file upload** from the public internet.

### Solution (implemented)

1. **Authentication required**

   - **`MailController.shareReport`** rejects requests when **`req.user.sub`** is missing (**`401 Unauthorized`** — **`Authentication required`**).
   - Same global **`AuthMiddleware`** contract as the rest of the API: non-**`/auth`** routes require a **Bearer JWT** before the controller runs.

2. **Relationship to F4**
   - The same **`share-report`** control is summarized under **F4** (mail bullet); **F6** is the dedicated tracking id for this endpoint class.

### Hardening (authenticated abuse / upload — implemented)

1. **`ShareReportDto`** — **`to`** (**`@IsEmail`**, length), **`subject`**, **`message`**, **`htmlBody`** with **`@MaxLength`**; validated by the global **`ValidationPipe`** on **`POST /mail/share-report`**. Optional text fields trim to **`undefined`** when empty after trim.
2. **Recipients** — Any address that passes **`@IsEmail`** may be used for **`to`** (product choice: authenticated users can share to arbitrary recipients). Abuse mitigation relies on **auth**, **DTO validation**, and operational controls (rate limits / monitoring — not in this repo).
3. **Attachments** — **`FileInterceptor('file', { limits: { fileSize: 5 MiB }, fileFilter })`**: policy constants in **`share-report.constants.ts`** — only **`application/pdf`** / **`application/x-pdf`**, or **`application/octet-stream`** with a **`.pdf`** name, or empty MIME with **`.pdf`** name. Oversized uploads are rejected by Multer limits.
4. **Filename** — **`MailService`** uses **`path.basename`** and strips unsafe characters before **`attachments[].filename`**.

### References

- `apps/backend/src/app/mail/share-report.constants.ts` — **max upload size**, **PDF MIME allowlist** (visible for review).
- `apps/backend/src/app/mail/mail.controller.ts` — **`shareReport`**, **`FileInterceptor`** options.
- `apps/backend/src/app/mail/dto/share-report.dto.ts` — **`ShareReportDto`**.
- `apps/backend/src/app/mail/mail.service.ts` — **`safeAttachmentFilename`**.
- `apps/frontend/src/app/research-copilot/components/download/ShareEmailModal.tsx` — pre-fills recipient with the signed-in user’s email when the modal opens.
- `apps/backend/src/app/middlewares/auth.middleware.ts` — JWT on **`/mail/*`**.
- `apps/backend/src/app/mail/mail.service.ts` — **`queueUserEmail`**, **`sendUserEmail`**, **`safeAttachmentFilename`**.

---

## F7 — RESOLVED

### Problem (as reported)

- **`POST /auth/login`** with an **empty JSON body** `{}` returned **HTTP 500** (`Internal server error`) instead of **HTTP 400** with validation errors, suggesting missing input validation before the service/DB layer.

### Solution (implemented)

1. **Global `ValidationPipe`** (`apps/backend/src/main.ts`)

   - Built via **`createAppValidationPipe()`** (`apps/backend/src/app/common/pipes/app-validation.pipe.ts`): **`whitelist`**, **`forbidNonWhitelisted`**, **`transform`**, **`transformOptions.enableImplicitConversion: false`**.
   - Malformed or empty bodies for **`LoginDto`** are rejected with **400** before **`AuthService.login`** runs.

2. **`LoginDto`** (`apps/backend/src/app/features/auth/dto/auth.dto.ts`)

   - **`email`**: **`@Transform`** (trim + lower) + **`@IsNotEmpty()`** + **`@IsString()`** + **`@IsEmail()`** + **`@MaxLength(254)`**.
   - **`password`**: **`@Transform`** (trim) + **`@IsNotEmpty()`** + **`@IsString()`** + **`@MinLength(1)`** + **`@MaxLength(128)`**.
   - **`AuthController.login`** types the body as **`LoginDto`**, so the pipe applies to this route.

3. **Regression tests**
   - **`apps/backend/src/app/features/auth/dto/login-auth.validation.spec.ts`** — `validateSync` cases plus **`createAppValidationPipe().transform`** for **`{}`**, partial bodies, unknown fields, and a valid trim/normalize path.
   - Run: **`yarn backend:test`** or **`npx nx run @ef-workspace/backend:test`** (uses **`apps/backend/vitest.config.ts`**).

### References

- `apps/backend/src/main.ts` — **`createAppValidationPipe()`** registration.
- `apps/backend/src/app/common/pipes/app-validation.pipe.ts` — shared **`ValidationPipe`** factory.
- `apps/backend/src/app/features/auth/dto/auth.dto.ts` — **`LoginDto`**.
- `apps/backend/src/app/features/auth/auth.controller.ts` — **`POST login`**.
- `docs/user-authentication-security.md` — login checklist (**§1.3**).

---

## F9 — RESOLVED

### Finding (informational)

- Pentest noted **`POST /auth/login`** returns the **same** outcome for **unknown user** and **wrong password** (**`401`** + **`Invalid credentials`**), which **prevents user enumeration**. **No action required** in the report.

### Change in this repo (align with that behavior)

- Previously, **no verified user** returned **400** **`User does not exist`** vs **401** **`Invalid credentials`** for a bad password — which **allowed** enumeration.
- **`AuthService.login`** now throws **`UnauthorizedException('Invalid credentials')`** in **both** cases so responses match the **F9** recommendation.

### References

- `apps/backend/src/app/features/auth/auth.service.ts` — **`login`**.
- `docs/user-authentication-security.md` — **§1.3** (login checklist, item **3**).

---

## F10 — RESOLVED

### Finding (informational)

- Pentest verified that **`alg:none`** JWTs and tokens with **tampered HMAC signatures** are **rejected** (e.g. **`401`** **`Invalid token`** on **`GET /auth/profile`** or any route using **`jwtService.verify`**). **No action required** in the report.

### Status in this repo

- **`@nestjs/jwt`** is configured with **`JWT_SECRET`** via **`JwtModule.registerAsync`** in **`auth.module.ts`**; **`AuthService.verifyToken`** and **`AuthMiddleware`** call **`jwtService.verify`**, which **enforces signature validation** and rejects invalid tokens.

### Optional hardening (not required for F10)

- Explicit **`verify` options** such as **`algorithms: ['HS256']`** to pin the allowed algorithm (defense in depth).

### References

- `apps/backend/src/app/features/auth/auth.module.ts` — **`JwtModule`**.
- `apps/backend/src/app/features/auth/auth.service.ts` — **`verifyToken`**.
- `apps/backend/src/app/middlewares/auth.middleware.ts` — Bearer verification for non-`/auth` routes.
