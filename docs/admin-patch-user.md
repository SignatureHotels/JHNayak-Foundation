# Admin user operations (PATCH & DELETE)

How **admin partial update** and **admin delete** are implemented: requirements, code locations, and rationale.

---

## Contents

- [Admin PATCH user](#admin-patch-user)
  - [Patch overview](#patch-overview)
  - [Patch request flow](#patch-request-flow)
  - [Patch requirements checklist](#patch-requirements-checklist)
- [Admin DELETE user](#admin-delete-user)
  - [Delete overview](#delete-overview)
  - [Delete request flow](#delete-request-flow)
  - [Delete requirements checklist](#delete-requirements-checklist)
- [Shared file index](#shared-file-index)
- [Summary](#summary)

---

## Admin PATCH user

### Patch overview

| Item | Value |
|------|--------|
| **HTTP method** | `PATCH` |
| **Route** | `/users/:userId` |
| **Body DTO** | `AdminPatchUserDto` |
| **Service** | `UsersService.adminPatchUser` |

Admins send **only fields that change** (delta). The server validates and sanitizes input, loads the current user once (with markets), applies a **delta `UPDATE`**, and **queues** notification email so the request does not wait on SMTP.

### Patch request flow

```mermaid
flowchart TD
    A["PATCH /users/:userId"] --> B["ValidationPipe + AdminPatchUserDto"]
    B --> C["DTO @Transform sanitization"]
    C --> D{"At least one field in body?"}
    D -->|No| E["400 — empty patch"]
    D -->|Yes| F["SELECT user + aggregated markets"]
    F --> G{"User exists?"}
    G -->|No| H["400 — User not found"]
    G -->|Yes| I{"email in patch?"}
    I -->|Yes| J["Domain check + duplicate email SELECT"]
    I -->|No| K["Compute delta vs current row"]
    J --> K
    K --> L{"Effective changes?"}
    L -->|No| M["200 — No effective changes"]
    L -->|Yes| N["UPDATE columns + markets if needed"]
    N --> O["queueUserEmail async"]
    N --> P["200 — success"]
```

**Steps (prose):**

1. Request reaches NestJS.
2. **DTO validation** — `ValidationPipe` + `class-validator` on `AdminPatchUserDto`.
3. **Sanitization** — `class-transformer` `@Transform` on the DTO (trim, lowercased email, cleaned arrays).
4. **Empty body guard** — at least one patch field (`adminPatchDeclaresFields`); otherwise `400` without an update query.
5. **Load user** — single `SELECT` with `string_agg` for current market names.
6. If no row → **`User not found`** and stop.
7. If `email` is in the patch → allowed-domain assertion + optional duplicate-email `SELECT`.
8. **Delta** — compare DTO to loaded row; if nothing would change → **`No effective changes`**, no `UPDATE`.
9. Otherwise → **`UPDATE`** only changed columns; refresh market mapping only when the normalized market set differs.
10. **Password** — `hashPasswordForStorage` in Node (`password-hash.ts`), then bind hashed value in SQL.
11. **Email** — `queueUserEmail` after successful work (handler does not await SMTP).

### Patch requirements checklist

#### 1. Use PATCH instead of PUT

**Status:** Satisfied  

**Location:** `apps/backend/src/app/features/users/users.controller.ts` — `@Patch(':userId')`, `adminPatchUser` (~108–116)

**Notes:** `PATCH /users/:userId` for partial updates.

---

#### 2. DTO validation

**Status:** Satisfied  

**Location:** `apps/backend/src/app/features/users/dto/admin-patch-user.dto.ts` — `AdminPatchUserDto`

**Notes:** Optional fields with `@IsString`, `@IsEmail`, lengths, `@IsIn` for `role`, array rules for `marketNames`.

---

#### 3. Payload sanitization

**Status:** Satisfied  

**Location:** Same DTO — `@Transform` (`optionalTrim`, `optionalTrimLowerEmail`, array trim for `marketNames`)

**Notes:** Trims and normalizes input before persistence and comparison.

---

#### 4. Avoid redundant DB reads for the same user

**Status:** Mostly satisfied  

**Location:** `users.service.ts` — `adminPatchUser` initial `SELECT` with `market_csv` (~364–379)

**Notes:** One query for profile + markets. A second `SELECT` runs only when `dto.email` is set (uniqueness check).

---

#### 5. Correct change detection

**Status:** Satisfied  

**Location:** `users.service.ts` — `setParts` / `changeLines`; `normalizeMarketsForCompare` + sorted market key (~408–470)

**Notes:** Compare each provided field to the loaded row (or normalized markets).

---

#### 6. Delta-only persistence

**Status:** Satisfied  

**Location:** Backend: `users.service.ts` — `sql.join(setParts, ...)` (~500–506). Frontend: `AddUser.tsx` (~134–157), `useUpdateUser.ts` — `api.patch`

**Notes:** `UPDATE` only includes changed columns; UI sends a delta from `editSnapshotRef`.

---

#### 7. No password hashing inside SQL

**Status:** Satisfied  

**Location:** `users.service.ts` ~441–447; `apps/backend/src/app/features/auth/password-hash.ts`

**Notes:** Bcrypt in application code; SQL binds the hash only.

---

#### 8. Strong typing (avoid `any` in this path)

**Status:** Satisfied for `adminPatchUser`  

**Location:** `users.service.ts` — `CurrentRow`, typed `updatedUser` (~385–392, ~486–498)

**Notes:** `MailService` attachment typing may still use `any` elsewhere.

---

#### 9. Email off the critical path

**Status:** Satisfied (in-process async)  

**Location:** `mail.service.ts` — `queueUserEmail` (~10–26); `adminPatchUser` ~533

**Notes:** Fire-and-forget microtask; optional future upgrade to a real queue worker.

---

#### 10. Early exit when there is nothing to save

**Status:** Satisfied after one read  

**Location:** `users.service.ts` — `setParts.length === 0 && !marketsChanged` (~472–483); `adminPatchDeclaresFields` (~330–338, 358–362)

**Notes:** Requires one DB read to compare server truth; client can skip empty deltas in `AddUser`.

---

## Admin DELETE user

### Delete overview

| Item | Value |
|------|--------|
| **HTTP method** | `DELETE` |
| **Route** | `/users/:userId` |
| **Body** | None |
| **Service** | `UsersService.adminDeleteUser` |

Deletes market mappings, user portfolios (stocks then portfolios), then the user row inside **one database transaction**. Notification email is sent **after** the transaction commits, via **`queueUserEmail`** (non-blocking).

### Delete request flow

```mermaid
flowchart TD
    A["DELETE /users/:userId"] --> B["verifyAdminToken"]
    B --> C{"targetUserId === adminId?"}
    C -->|Yes| D["400 — cannot delete self"]
    C -->|No| E["SELECT email, first_name"]
    E --> F{"User exists?"}
    F -->|No| G["400 — User not found"]
    F -->|Yes| H["BEGIN transaction"]
    H --> I["DELETE user_to_market_mapping"]
    I --> J["deleteUserPortfolios tx"]
    J --> K["DELETE users RETURNING"]
    K --> L{"Row deleted?"}
    L -->|No| M["400 — User not found"]
    L -->|Yes| N["COMMIT"]
    N --> O["queueUserEmail async"]
    O --> P["200 — success JSON"]
```

**Steps (prose):**

1. Admin token verified; self-delete rejected.
2. **Pre-fetch** target `email` and `first_name` for the post-commit email (user row still present).
3. **`database.transaction`**: delete market rows → `PortfolioService.deleteUserPortfolios(userId, tx)` → delete user row with `RETURNING`; missing row after deletes throws **`User not found`** (transaction rolls back).
4. After successful commit → **`queueUserEmail`** with subject and body aligned on **permanent account deletion** (not “deactivation”).
5. Return JSON success.

### Delete requirements checklist

#### 1. No try/catch inside the transaction callback

**Status:** Satisfied  

**Location:** `users.service.ts` — `adminDeleteUser` (~562–579): `await this.database.transaction(async (tx) => { ... })` with no inner `try`/`catch`

**Notes:** Failures propagate; the client library rolls the transaction back.

---

#### 2. Rely on automatic transaction rollback (no manual rollback)

**Status:** Satisfied  

**Location:** Same block — no explicit `ROLLBACK` or catch-and-swallow in the service transaction

**Notes:** Do not catch errors inside the callback only to rethrow a generic message unless product requires it; current path lets the driver roll back on thrown errors.

---

#### 3. Consistent email wording (deactivation vs deleted)

**Status:** Satisfied (after copy alignment)  

**Location:** `users.service.ts` — subject and body after successful delete (~581–590)

**Notes:** Subject and body both describe **permanent deletion** and explicitly clarify this is **not** a temporary deactivation, so terminology matches user-visible expectations.

---

#### 4. Email sending via background worker pattern

**Status:** Satisfied (same pattern as PATCH)  

**Location:** `users.service.ts` ~592; `mail.service.ts` — `queueUserEmail`

**Notes:** `queueUserEmail` does not block the HTTP response on SMTP. A separate process queue (e.g. BullMQ) remains an optional hardening step.

---

#### 5. try/catch for password hashing (delete path)

**Status:** Not applicable to DELETE; satisfied for hashing in general  

**Location:** `apps/backend/src/app/features/auth/password-hash.ts` — `hashPasswordForStorage` wraps `bcrypt.hash` in `try`/`catch` and maps failure to `InternalServerErrorException`

**Notes:** **Admin delete does not change passwords**, so no hashing runs on this path. Add/patch flows that set a password use `hashPasswordForStorage` for centralized error handling.

---

#### 6. No try/catch inside portfolio cleanup when used as part of the delete transaction

**Status:** Satisfied (aligned with PATCH/delete guidelines)  

**Location:** `apps/backend/src/app/features/portfolio/portfolio.service.ts` — `deleteUserPortfolios` (no inner `try`/`catch`; errors propagate so the enclosing `adminDeleteUser` transaction rolls back)

**Notes:** Previously an inner `catch` rethrew `InternalServerErrorException`, which was redundant with automatic rollback and obscured the original error. Removal keeps one failure mode: throw → rollback.

---

## Shared file index

| Concern | Path |
|---------|------|
| Routes (PATCH, DELETE, etc.) | `apps/backend/src/app/features/users/users.controller.ts` |
| PATCH DTO | `apps/backend/src/app/features/users/dto/admin-patch-user.dto.ts` |
| PATCH + DELETE logic | `apps/backend/src/app/features/users/users.service.ts` |
| Portfolio cleanup (delete) | `apps/backend/src/app/features/portfolio/portfolio.service.ts` — `deleteUserPortfolios` |
| Password hashing (`hashPasswordForStorage`, `try`/`catch` on bcrypt) | `apps/backend/src/app/features/auth/password-hash.ts` |
| Background mail | `apps/backend/src/app/mail/mail.service.ts` |
| Shared PATCH request type | `packages/shared-utility/src/lib/types/users.ts` — `AdminPatchUserRequest` |
| Client PATCH | `apps/frontend/src/api-hooks/users/useUpdateUser.ts`, `AddUser.tsx` |
| Client DELETE | `useAdminDeleteUser` and callers (e.g. admin user UI) |

---

## Summary

**PATCH:** Validated/sanitized DTO, one primary read (+ optional email uniqueness read), delta `UPDATE`, app-side bcrypt, typed core path, `queueUserEmail`, no-op when delta is empty.

**DELETE:** Single transaction without inner try/catch in `users.service.ts`; portfolio delete helper no longer wraps transactional work in its own try/catch; email uses **`queueUserEmail`** with **consistent “permanent deletion”** copy; password hashing is **N/A** on delete, and **`hashPasswordForStorage`** covers hashing **`try`/`catch`** where passwords are set.
