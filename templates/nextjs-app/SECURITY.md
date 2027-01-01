# Security — nextjs-app Template

Template-specific hardening. The monorepo-wide baseline lives in the
[root SECURITY.md](../../SECURITY.md); auth/crypto/error plumbing lives only in
`@myapp/server-utils`.

## Session cookies

- Tokens are jose HS256 JWTs (`createAuthToken`/`verifyToken`) — never `jsonwebtoken`.
- The session cookie is set `httpOnly`, `sameSite: 'lax'`, `secure` in production,
  with a 24h `maxAge` (`src/app/actions.ts`).
- `AUTH_SECRET` must be at least 32 characters and unique per environment. Never commit
  `.env.local` (gitignored).

## Passwords

- scrypt with a per-password random salt via `hashPassword`/`verifyPassword`
  (`@myapp/server-utils`), compared with `timingSafeEqual`. Never `bcryptjs`, never
  store plaintext.

## Input validation

- Every server action and route validates with the shared zod schemas in
  `@myapp/types` (`API.Validators.*`). Never trust client input.
- Sanitize any user HTML with DOMPurify (`@myapp/utils`) — never regex-sanitize.

## Errors

- Server actions return generic `{ success: false, error: { code, message } }` payloads;
  never leak stack traces or DB errors to the client. Log details server-side with
  the redacted logger from `@myapp/server-utils`.

## Database

- Drizzle (`@myapp/db`) parameterizes all queries. Set `ssl: 'require'` on the
  Postgres connection in production.

## Pre-deployment checklist

- [ ] `AUTH_SECRET` strong and unique, set via env (not in code)
- [ ] `DATABASE_URL` uses TLS
- [ ] Session cookie `secure` in production (automatic via `NODE_ENV`)
- [ ] All inputs validated with `@myapp/types` zod schemas
- [ ] No secrets in logs or client bundles
- [ ] `pnpm deps:audit` clean (CI fails on high/critical)

## Related

- [Root SECURITY.md](../../SECURITY.md)
- [INTEGRATION_CHECKLIST.md](./INTEGRATION_CHECKLIST.md)
- [README.md](./README.md)
