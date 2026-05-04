# VAPT findings — resolution log

This document records **how each reported finding was addressed** in code or configuration, so reviewers can map **VAPT item → problem → fix** without reading the full codebase.

| ID   | Title (short)                         | Status   |
|------|----------------------------------------|----------|
| F1   | Improper validation on user update   | Resolved |
| F2   | No rate limiting on login              | Pending  |
| F3   | IDOR: cross-user portfolio access      | Resolved |
| F4   | Unauthenticated / weakly guarded mutating APIs | Resolved |
| F6   | Unauthenticated file upload / mail share-report relay | Resolved |
| F7   | 500 on malformed login body (`{}`)                  | Resolved |
| F9   | Login anti–user enumeration (informational)       | Resolved |
| F10  | JWT `alg:none` / signature tampering rejected (informational) | Resolved |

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

### References

- Controller: `apps/backend/src/app/features/users/users.controller.ts` — passes **`admin.sub`** into **`adminPatchUser`**.  
- Service guard: `apps/backend/src/app/features/users/users.service.ts` — early check before load/update.  
- Broader auth/user security notes: `docs/user-authentication-security.md` (Admin PATCH checklist, row **11**).

---

## F2 — Pending

*No resolution recorded in this repo yet.*  
*(Report: rate limiting / brute-force protections on `POST /auth/login`.)*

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

### References

- `apps/backend/src/app/features/portfolio/portfolio.controller.ts` — **`assertPortfolioUserIdAccess`**.  
- `apps/backend/src/app/middlewares/auth.middleware.ts` — **`JwtPayload`** includes **`role`**.

**Note:** Mutating **`portfolioId`** routes now enforce **owner or `admin`** (and **admin-only** delete of shared portfolio id **4**, system-wide stock actions/deletes, and cache flush). See **F4**.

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

4. **High-privilege operations**  
   - **`DELETE /portfolio/cache/flush`**: **`admin` only** + **`requireAuthUser`**; **`flushCache()`** implemented on **`PortfolioService`** (no-op log until a real cache layer exists).  
   - **`PUT .../stocks-action-system-wide/:stockId`**: **`admin` only** + **`requireAuthUser`** (in addition to existing system-wide delete guard).  
   - **`DELETE .../stocks-system-wide/:stockId`**: unchanged **`admin`** rule, now preceded by **`requireAuthUser`**.

5. **Ingestion**  
   - **`POST /portfolio/ingest`**: requires authenticated user with **JWT `email`**; **`body.requested_by` is no longer** accepted as a substitute for identity (prevents unauthenticated or spoofed sender identity if middleware were ever misconfigured).

6. **Mail**  
   - **`POST /mail/share-report`**: requires **`req.user.sub`** (**401** if missing).

7. **Misc**  
   - **`POST /portfolio/check-existence`**: requires **`requireAuthUser`**.

### References

- `apps/backend/src/app/features/portfolio/portfolio.controller.ts` — **`requireAuthUser`**, **`flushCache`**, **`updatePortfolioStockActionSystemWide`**, ingest, mutating portfolio handlers.  
- `apps/backend/src/app/features/portfolio/portfolio.service.ts` — **`assertPortfolioWriteAllowed`**, **`flushCache`**, updated **`deletePortfolio`**, **`updatePortfolio`**, **`addStocksToPortfolio`**, stock mutation methods.  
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

### Optional hardening (not required to close the “unauthenticated” finding)

- **Recipient policy:** restrict **`to`** (e.g. caller’s own email, allowlisted domains, or known users) to limit **authenticated** relay abuse.  
- **`FileInterceptor`:** explicit **`limits.fileSize`** and **`fileFilter`** (MIME allowlist, e.g. PDF) for upload abuse and type safety.

### References

- `apps/backend/src/app/mail/mail.controller.ts` — **`shareReport`** (`@Request`, **`UnauthorizedException`** when unauthenticated).  
- `apps/backend/src/app/middlewares/auth.middleware.ts` — JWT on **`/mail/*`**.  
- `apps/backend/src/app/mail/mail.service.ts` — **`queueUserEmail`** (async send).

---

## F7 — RESOLVED

### Problem (as reported)

- **`POST /auth/login`** with an **empty JSON body** `{}` returned **HTTP 500** (`Internal server error`) instead of **HTTP 400** with validation errors, suggesting missing input validation before the service/DB layer.

### Solution (existing implementation — no code change required)

1. **Global `ValidationPipe`** (`apps/backend/src/main.ts`)  
   - **`whitelist: true`**, **`forbidNonWhitelisted: true`**, **`transform: true`**.  
   - Malformed or empty bodies for **`LoginDto`** should be rejected with **400** before **`AuthService.login`** runs.

2. **`LoginDto`** (`apps/backend/src/app/features/auth/dto/auth.dto.ts`)  
   - **`email`**: **`@Transform`** (trim + lower) + **`@IsEmail()`** + **`@MaxLength(254)`**.  
   - **`password`**: **`@Transform`** (trim) + **`@IsString()`** + **`@MinLength(1)`** + **`@MaxLength(128)`**.  
   - **`AuthController.login`** types the body as **`LoginDto`**, so the pipe applies to this route.

3. **Deployment note**  
   - If a pentest still sees **500** on **`{}`**, confirm production runs this **`main.ts`** bootstrap (same global pipe). Optional future hardening: **`@IsNotEmpty()`** on fields or a defensive guard at the top of **`login()`** — not required when the pipe + DTO behave as above.

### References

- `apps/backend/src/main.ts` — **`ValidationPipe`** registration.  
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
