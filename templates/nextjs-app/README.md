# nextjs-app template

Fullstack Next.js 14 (App Router) app — the starting point for product/SaaS apps and
e-commerce storefronts in this monorepo.

## Stack

- **Next.js 14 App Router** — server components, route handlers (`src/app/api/*`), server
  actions (`src/app/actions.ts`).
- **Auth** — jose HS256 session cookies + scrypt password hashing from
  `@myapp/server-utils` (`src/lib/auth.ts`). Never jsonwebtoken/bcryptjs.
- **Contracts** — zod schemas from `@myapp/types` (`API.Validators`) validate every input.
- **DB** — Drizzle via `@myapp/db` when `DATABASE_URL` is set (`src/lib/db.ts`); an
  in-memory user service keeps local dev zero-setup.

## Run

```bash
pnpm create-from-template nextjs-app ../my-app   # from the monorepo root
cd ../my-app
cp .env.example .env.local   # set AUTH_SECRET (min 32 chars)
pnpm install
pnpm dev                     # http://localhost:3000
```

Routes: `GET /` (landing), `GET /api/health`, plus the register/login server actions.

```bash
pnpm test          # vitest: health route, session tokens, user service
pnpm build         # next build
pnpm start         # next start (production)
pnpm type-check    # tsc --noEmit
```

## Persistence

Set `DATABASE_URL=postgresql://...` and replace the in-memory user service in
`src/lib/users.ts` with Drizzle queries against `@myapp/db` (`packages/db/src/schema.ts`).
For Stripe checkout, see the `api-server` template's commerce routes.
