# Security

This file grows lesson by lesson. Last update: Lesson 3 (authentication).

## Passwords
- Hashed with **Argon2id** (`src/lib/auth/password.ts`), OWASP minimum settings (19 MiB, 2 iterations).
- Rules: 10-128 characters with at least one letter and one number (`src/lib/validations/auth.ts`).
- Login with an unknown email still runs a hash check, so response time doesn't reveal which emails exist.

## Sessions
- Database sessions (`Session` table). The cookie `bn_session` holds a random 256-bit token; the database stores only its SHA-256 hash.
- Cookie flags: `HttpOnly`, `SameSite=Lax`, `Secure` in production, 30-day expiry.
- Logout revokes the row; "log out on all devices", password change and password reset revoke the others.
- Suspended users are locked out on their next request.

## Email tokens
- Verify-email (24 h) and reset-password (1 h) links are single-use, stored as hashes, and claimed with an atomic `UPDATE ... WHERE usedAt IS NULL`.
- Asking for a new link invalidates older ones.
- The verify page needs a button click (POST), so email scanners that open links can't use the token up.
- Token pages send `Referrer-Policy: no-referrer`.

## Authorization
- Roles: `CUSTOMER`, `ADMIN`. Registration always assigns `CUSTOMER`; Zod strips any extra fields such as `role`.
- Server-side guards `requireUser()` / `requireAdmin()` (`src/lib/auth/guards.ts`) run in every protected page, server action and route handler.
- `src/proxy.ts` only does a fast, optimistic redirect when there's no cookie at all. It is not the security boundary.
- Customers who open `/admin` get a "not found" page. The admin login refuses non-admins with the same message as a wrong password.

## Abuse protection
- Database-backed rate limits (`src/lib/security/rate-limit.ts`): login 30/15 min per IP and 8/15 min per email; register 10/h per IP; forgot-password 10/h per IP and 3/h per email; resend verification 3/h; change password 5/15 min.
- The same vague error for wrong email, wrong password and non-admin logins. "Forgot password" answers identically whether or not the account exists.

## CSRF, redirects and headers
- Server Actions: Next.js accepts only POST and checks that `Origin` matches `Host`.
- REST API writes (`/api/*` except `/api/webhooks/*`) must have a matching `Origin` (`src/proxy.ts`).
- `?next=` redirects only accept paths on our own site (`src/lib/security/safe-redirect.ts`).
- Headers (`next.config.ts`): `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and HSTS in production. `X-Powered-By` is removed.
- Submit buttons stay disabled until the page is interactive, so a form can never fall back to a GET that would put a password in the URL.

## Secrets
- All secrets come from environment variables. `.env` is git-ignored; `.env.example` documents the names with fake values.
- Demo passwords for the seed come from `.env` and are hashed. The seed refuses to run in production.

## Known gaps (planned)
- Content-Security-Policy header: Lesson 13.
- Audit log entries for admin actions: Lesson 10.
- Dependency audit: `npm audit` reports a high-severity issue in `effect`, used only by the Prisma CLI at development time. Re-checked in Lesson 13.
