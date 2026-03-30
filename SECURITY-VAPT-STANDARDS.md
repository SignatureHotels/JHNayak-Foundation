# Security And VAPT Standards

## Purpose
This document defines the minimum security standards that all services, APIs, background jobs, and frontend integrations must follow to reduce recurring VAPT findings and improve audit readiness.

This is a preventive standards document, not a one-time remediation list. Teams must use it during design, implementation, code review, testing, release, and production operations.

## Scope
This standard applies to:
- Backend APIs
- Frontend applications
- Scheduled jobs and workers
- Infrastructure configuration that affects application security
- CI/CD pipelines
- Third-party integrations
- Logging, monitoring, and observability

## Security Principles
- Default deny: deny access unless explicitly allowed.
- Least privilege: users, services, and systems get only the access they need.
- Fail safe: missing or invalid security configuration must fail startup or fail the request safely.
- Secure by default: the safe path must be the easiest path for engineers.
- Defense in depth: do not rely on a single control.
- No hidden exceptions: any security exception must be documented, approved, time-bound, and reviewed.

## Severity And Response Standard
### Critical
- Examples: SQL injection, remote code execution, auth bypass, exposed production secrets, unrestricted arbitrary file access.
- Rule: release blocker.
- SLA: hotfix immediately, same day when possible.
- Requirement: root cause analysis, test coverage, and verification evidence before closure.

### High
- Examples: IDOR, missing RBAC for privileged actions, hardcoded credentials, broken CORS with credentials, missing validation on sensitive endpoints.
- Rule: must be fixed before production release.
- SLA: current sprint or emergency release depending on exposure.
- Requirement: add preventive code pattern or shared utility, not only endpoint-level patching.

### Medium
- Examples: missing rate limiting, missing upload limits, sensitive logs, token revocation gaps, stack traces in responses.
- Rule: must be planned and fixed before the next VAPT cycle or release train.
- SLA: next sprint unless formally deferred.
- Requirement: risk acceptance is allowed only with compensating controls and approval.

### Low
- Examples: missing defense-in-depth headers, weak hardening defaults, incomplete audit documentation.
- Rule: fix opportunistically or bundle into hardening work.
- SLA: backlog, but must be tracked.

## Mandatory Engineering Baseline
The following are non-negotiable unless an approved exception exists:
- No hardcoded secrets, API keys, passwords, tokens, or private keys in source code.
- No raw SQL built with string concatenation for user-controlled input.
- No endpoint may rely on authentication alone when resource ownership or role checks are needed.
- No controller may accept unvalidated body, query, or path payloads on sensitive operations.
- No sensitive data may be written to logs in clear text.
- No internal stack traces or implementation details may be returned to clients.
- No unrestricted file uploads, downloads, path handling, or object-storage path usage.
- No wildcard CORS with credentials.
- No production release without security checks in CI.

## Secure Coding Standards
### 1. Secrets And Configuration
Required:
- Store secrets only in environment variables, secret managers, or vault systems.
- Treat missing critical configuration as startup failure.
- Rotate any secret that was ever committed to git, shared in chat, or exposed in logs.
- Use separate secrets per environment.
- Keep `.env.example` limited to placeholders only.

Forbidden:
- Fallbacks like `process.env.JWT_SECRET || 'secretKey'`
- Placeholder runtime credentials like `'user'`, `'pass'`, or default API keys in executable code
- Reusing production credentials in development or staging

Required implementation pattern:
- Use typed configuration accessors or `getOrThrow` style helpers.
- Validate non-empty values and expected formats during startup.

### 2. Authentication
Required:
- Use strong signing secrets and secure password hashing such as bcrypt.
- Keep access tokens short-lived where possible.
- Implement token revocation or rotation for any environment where token theft is in scope.
- Separate public auth routes from protected routes clearly.
- Log auth events without logging passwords, OTPs, reset tokens, or access tokens.

Recommended:
- Use refresh tokens with rotation for long-lived sessions.
- Add MFA for administrative or high-risk flows.
- Rate-limit login, OTP, forgot-password, and token issuance routes.

Forbidden:
- Long-lived tokens without revocation strategy
- Logging login request bodies or password fields

### 3. Authorization, RBAC, And IDOR Prevention
Required:
- Enforce authorization at both role level and resource level.
- Validate ownership, tenant scope, or policy access for every object referenced by route params, query IDs, body identifiers, storage keys, or similar resource references.
- Use a shared authorization service, policy layer, or guards for repeatable access checks.
- Prefer queries that scope data directly to the authenticated user instead of filtering after fetch.

Minimum standard:
- RBAC decides what type of action is allowed.
- Object-level authorization decides whether the user can access this specific record.

Forbidden:
- "User is authenticated" as the only check for privileged or tenant-scoped data
- Controller methods that accept direct object IDs without ownership validation

### 4. Input Validation And DTO Standards
Required:
- Apply a global validation layer.
- Use DTOs for all request bodies, query params, and route params on non-trivial endpoints.
- Enable whitelisting and reject unknown fields for sensitive APIs.
- Validate types, formats, ranges, enum values, array sizes, and string lengths.
- Enforce request body size limits.

Recommended NestJS baseline:
- `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`

Forbidden:
- Passing raw `@Body()`, `@Query()`, or `@Param()` objects directly into service logic for security-sensitive flows
- Accepting free-form objects where strict schemas are possible

### 5. Database And Query Safety
Required:
- Use parameterized queries only.
- Use ORM or query builder placeholders for all user-controlled values.
- Treat dynamic SQL identifiers separately from dynamic values; allowlist identifiers if they must be dynamic.
- Validate and normalize input before query construction.

Preferred patterns:
- Tagged SQL templates with bound parameters
- `sql.join` or equivalent for dynamic conditions
- Repository methods that encapsulate approved query patterns

Forbidden:
- `sql.raw()` with concatenated user input
- Building `WHERE`, `ORDER BY`, `LIMIT`, or `OFFSET` with unchecked strings

### 6. HTTP Security Headers And Browser Controls
Required:
- Enable Helmet or equivalent hardening middleware.
- Use CSP with explicit directives and no unsafe wildcards unless fully justified.
- Set `frame-ancestors 'none'` or a strict allowlist.
- Set `Permissions-Policy`.
- Set `Referrer-Policy`.
- Use `X-Content-Type-Options: nosniff`.
- Use `X-Frame-Options: DENY` or an equivalent strict setting.

HSTS standard:
- Enable in production for HTTPS.
- Enable in staging only if staging is genuinely HTTPS.
- Do not rely on HSTS for localhost over plain HTTP.

CORS standard:
- Use explicit origin allowlists.
- Never use `origin: '*'` with `credentials: true`.
- Keep allowed methods and headers minimal.

### 7. Logging, Monitoring, And Information Disclosure
Required:
- Redact passwords, tokens, cookies, OTPs, secrets, API keys, and personal identifiers from logs.
- Avoid logging full request and response bodies by default.
- Use request IDs and trace IDs for correlation.
- Return generic error messages to clients.
- Keep stack traces in internal logs only when required and protected.

Recommended:
- Centralize log sanitization utilities.
- Use structured logging and redaction configuration.
- Review log schemas during code review.

Forbidden:
- Logging auth bodies, reset-password payloads, raw cookies, bearer tokens, or secret headers
- Returning `error.message` directly to clients for infrastructure or internal failures

### 8. File Upload, Download, And Path Safety
Required:
- Limit file sizes.
- Allowlist file types and MIME types.
- Sanitize filenames and response download names.
- Reject path traversal patterns such as `..`, encoded traversal, absolute paths, or unexpected prefixes.
- Restrict object storage access to approved prefixes only.

Forbidden:
- Passing user input directly into file system paths, S3 keys, or signed URL generators
- Reflecting user-provided filenames directly into `Content-Disposition`

### 9. Rate Limiting, Abuse Prevention, And DoS Controls
Required:
- Rate-limit login, signup, forgot-password, OTP, AI, search, export, and large download endpoints.
- Set request body size limits.
- Set upload size and count limits.
- Apply timeouts to external calls.
- Add pagination or bounded defaults for list endpoints.

Recommended:
- Per-user and per-IP throttling
- Circuit breakers or retry budgets for external dependencies

### 10. Error Handling
Required:
- Use a global exception filter or equivalent error boundary.
- Standardize client-safe error responses.
- Distinguish user errors from internal errors.
- Log internal details privately, not in client payloads.

Forbidden:
- Returning stack traces, SQL errors, cloud provider errors, or internal hostnames to the client

### 11. Dependency And Supply Chain Security
Required:
- Run dependency vulnerability scans in CI.
- Pin or control dependency versions through the package manager.
- Review security advisories before major upgrades.
- Remove unused packages.

Recommended:
- Secret scanning in CI
- Software bill of materials for regulated environments
- Dependabot or scheduled dependency review

### 12. External Integrations
Required:
- Use allowlisted outbound URLs.
- Keep API keys in secret storage only.
- Validate and sanitize any data echoed back to clients.
- Set request timeouts and safe retry behavior.

Forbidden:
- Using user-controlled hosts for outbound calls unless SSRF-safe design is in place

### 13. DevOps, Platform, And Runtime Security
Required:
- Store production secrets in approved secret stores or platform-managed secret systems, not in source control, container images, CI variables without protection, or shared documents.
- Enforce least-privilege IAM for humans, workloads, CI/CD runners, service accounts, and cloud resources.
- Protect CI/CD with mandatory security gates appropriate to the stack: linting, tests, dependency scan, secret scan, and infrastructure or container scan where applicable.
- Keep environment separation strict: development, QA, staging, and production must not share secrets, databases, or privileged credentials.
- Enforce HTTPS for public and non-local environments. Apply HSTS only where HTTPS is truly enabled end to end.
- Restrict inbound and outbound network access to what is required. Prefer private networking for databases, caches, queues, and internal services.
- Keep systems patched and base images current. Remove unused services, packages, ports, and credentials.
- Ensure logs, metrics, traces, and audit trails are retained securely and protected from unauthorized access or tampering.
- Encrypt sensitive data in transit and at rest using approved platform capabilities or vetted cryptographic controls.
- Back up critical data securely and test restoration procedures on a defined schedule.

Recommended:
- Use infrastructure as code with peer review and security scanning.
- Use signed artifacts or trusted registries for build outputs and container images.
- Run workloads as non-root where possible and prefer read-only filesystems for containerized services when compatible.
- Add alerting for auth failures, privilege changes, unusual traffic, repeated rate-limit violations, and deployment/config drift.
- Keep deployment approvals and production configuration changes auditable.
- Use egress allowlists or equivalent controls for services that call external providers.

Forbidden:
- Sharing production secrets in chat, tickets, screenshots, plaintext runbooks, or unprotected CI logs
- Allowing broad admin or wildcard permissions when narrower roles are feasible
- Publishing internal services directly to the internet without explicit need, authentication, and monitoring
- Treating one-time VAPT cleanup as a substitute for CI/CD enforcement and runtime controls

## Required Shared Controls For NestJS Services
Every NestJS API should have:
- Global validation pipe
- Secure logger with redaction
- Helmet configuration
- Strict CORS allowlist
- Request size limit
- Rate limiting
- Central exception filter
- Central config validation
- Auth guard or middleware plus role and ownership checks

## Pull Request Security Checklist
Every PR touching backend, auth, storage, infra, or external APIs must confirm:
- No new hardcoded secrets or insecure fallbacks
- No string-built SQL with user input
- Validation added or preserved for new inputs
- Authorization and ownership checks added for new object IDs
- Logs do not expose secrets, tokens, or request bodies
- File and path inputs are sanitized
- Errors returned to clients are generic
- Tests cover security-sensitive branches where practical
- Documentation or env example updates are included for new security settings

## Release Gate Checklist
Release is blocked if any of the following are true:
- Open Critical issue exists
- High issue affects an exposed endpoint and lacks formal approval
- Required secrets are missing or defaulted
- Security tests or scans failed
- Known VAPT finding has regressed
- Access control coverage for new endpoints is unverified

Recommended release checks:
- Static analysis and linting
- Unit and integration tests
- Dependency scan
- Secret scan
- Smoke test for auth, headers, CORS, and critical endpoints
- Manual verification of privileged and cross-tenant access paths

## Audit Readiness Evidence
Maintain the following evidence for each release:
- Architecture and data flow notes for sensitive areas
- Security-related environment variables and where they are managed
- Recent dependency scan results
- Recent secret scan results
- Header verification output for public endpoints
- Sample authorization test cases for object ownership
- VAPT finding tracker with status, owner, due date, and evidence links

## Exception Process
Any deviation from this standard must include:
- Business reason
- Risk description
- Compensating controls
- Named approver
- Expiry date
- Tracking ticket

Expired exceptions must be treated as active findings.

## Recommended Secure Defaults For This Repository
Based on observed findings, this repository should treat the following as mandatory:
- Parameterized Drizzle queries only
- Required `JWT_SECRET`, SMTP credentials, and external API keys
- Explicit CORS allowlist via environment configuration
- Helmet with CSP, HSTS where applicable, and `Permissions-Policy`
- DTO-based validation for all request input
- Authorization checks for every endpoint using resource identifiers from params, query strings, request bodies, headers, file paths, or storage keys
- Sanitized request logging with sensitive-field masking
- No stack traces in client responses
- Rate limiting on authentication, mail, AI, and large data endpoints

## Security Backlog Categories
Use these labels in Jira or task tracking:
- `security-critical`
- `security-high`
- `security-medium`
- `security-low`
- `security-hardening`
- `security-audit`
- `security-secrets`
- `security-auth`
- `security-authorization`
- `security-input-validation`
- `security-logging`

## Ownership
- Engineering owns secure implementation.
- Reviewers own enforcement during code review.
- Tech leads own exception approval routing and backlog prioritization.
- DevOps owns secure secret storage, CI/CD gates, and runtime configuration.
- Product owners must not downgrade security severity without security review.

## How To Use This Document
Use this document in five places:
1. During design: identify which controls apply before implementation starts.
2. During coding: follow the required patterns instead of ad-hoc fixes.
3. During review: use the PR checklist as a mandatory reviewer guide.
4. Before release: run the release gate checklist.
5. After VAPT: update this document if a new class of issue appears.

## Definition Of Done For Security-Sensitive Changes
A change is not done until:
- The code follows this standard
- Config and env requirements are documented
- Relevant tests or verification steps are completed
- Logging and error handling are safe
- Authorization and validation are verified
- No new VAPT regression is introduced
