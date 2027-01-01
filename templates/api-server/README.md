# api-server template

Hono REST + OpenAPI backend. Server-agnostic (Web Standards `fetch`), so the same
`app.fetch` runs on Node, Bun, Deno, Cloudflare Workers, Vercel/Netlify edge,
and AWS Lambda via the official Hono adapters.

## Stack

- **Hono** + `@hono/zod-openapi` — REST routes whose OpenAPI 3.1 spec is derived
  from the shared zod schemas in `@myapp/types` (`API.Validators`).
- **Auth** — jose HS256 JWTs + scrypt password hashing from
  `@myapp/server-utils`. Never jsonwebtoken/bcryptjs.
- **DB** — Drizzle ORM via `@myapp/db` when `DATABASE_URL` is set; otherwise an
  in-memory store so the template runs with zero setup.
- **Docs** — Swagger UI at `/docs`, raw spec at `/api/spec`.

## Run

```bash
pnpm create-from-template api-server ../my-api   # from the monorepo root
cd ../my-api
cp .env.example .env    # set AUTH_SECRET (min 32 chars)
pnpm install
pnpm dev                # http://localhost:3000
```

Endpoints: `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`,
`GET/POST /api/users`, `GET/PATCH/DELETE /api/users/{id}` (mutations need
`Authorization: Bearer <token>`), `GET /api/spec`, `GET /docs`.

```bash
pnpm test     # vitest: health, auth, validation, users CRUD
pnpm build    # tsc emit to dist/
pnpm start    # tsx src/index.ts
```

## Hosting matrix

| Platform | Adapter |
| --- | --- |
| Node.js | `@hono/node-server` (used by `src/index.ts`) |
| Bun | `Bun.serve({ fetch: app.fetch })` |
| Deno | `Deno.serve(app.fetch)` |
| Cloudflare Workers | `export default app` |
| Vercel / Netlify | `handle(app)` from `@hono/vercel` / `@hono/netlify` |
| AWS Lambda | `handle(app)` from `@hono/aws-lambda` |

## Monorepo usage

Copy this directory into `packages/` unchanged — workspace deps resolve via
`workspace:*` and the root tsconfig paths.
