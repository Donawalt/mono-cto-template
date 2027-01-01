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

### Commerce (products / cart / checkout)

- `GET /api/products?page=&limit=&search=` (public), `GET /api/products/{id}` (public)
- `POST /api/products`, `PATCH/DELETE /api/products/{id}` (auth)
- `GET /api/cart`, `POST /api/cart/items`, `DELETE /api/cart/items/{productId}` (auth)
- `POST /api/checkout` (auth) — creates a Stripe Checkout Session; set `STRIPE_SECRET_KEY`
  and `APP_URL`. `GET /api/orders` (auth).
- `POST /api/webhooks/stripe` — verifies `stripe-signature` with `STRIPE_WEBHOOK_SECRET`
  (`stripe listen --forward-to localhost:3000/api/webhooks/stripe`) and marks orders paid.

The demo catalog/cart/orders use in-memory stores; set `DATABASE_URL` and extend the stores
in `src/store/` to Drizzle (`@myapp/db` — see `packages/db/src/schema.ts` for
`products`/`orders`/`order_items` tables) for persistence.

```bash
pnpm test     # vitest: health, auth, validation, users CRUD
pnpm build    # tsc emit to dist/
pnpm start    # tsx src/index.ts
```

## Rate limiting

`rateLimit()` defaults to an in-memory store keyed by the rightmost `X-Forwarded-For` IP
(spoof-resistant behind exactly one trusted proxy; override with `keyExtractor`). The default
store is per-instance: on serverless or multi-instance hosts (Cloudflare Workers, Lambda),
inject a shared store — `rateLimit({ store: myKvStore })` where the store implements
`RateLimitStore` (`increment(key, windowMs)`), e.g. backed by Cloudflare KV or Upstash Redis.

## Hosting matrix

| Platform           | Adapter                                             |
| ------------------ | --------------------------------------------------- |
| Node.js            | `@hono/node-server` (used by `src/index.ts`)        |
| Bun                | `Bun.serve({ fetch: app.fetch })`                   |
| Deno               | `Deno.serve(app.fetch)`                             |
| Cloudflare Workers | `export default app`                                |
| Vercel / Netlify   | `handle(app)` from `@hono/vercel` / `@hono/netlify` |
| AWS Lambda         | `handle(app)` from `@hono/aws-lambda`               |

## Monorepo usage

Scaffold it into `apps/` with `pnpm app:new api-server [name]` — `@myapp/*` deps resolve via
`workspace:*` through `node_modules` → package `exports` (`import` → `dist/*.mjs`; the
scaffolder strips the vendor tsconfig `paths` so resolution doesn't escape the app dir).
Run `pnpm build` once (or `pnpm dev`, which builds packages first via `^build`).
