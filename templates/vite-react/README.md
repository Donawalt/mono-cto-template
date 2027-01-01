# vite-react template

React 18 + Vite 5 SPA with TanStack Router, TanStack Query, Tailwind CSS, and
Lenis smooth scrolling. Progressive enhancement: the page ships semantic HTML
with a `<noscript>` fallback, and forms POST to the real api-server endpoints.

## Run

```bash
pnpm create-from-template vite-react ../my-app   # from the monorepo root
cd ../my-app
cp .env.example .env.local   # VITE_API_URL=http://localhost:3000
pnpm install
pnpm dev                     # http://localhost:3000
```

Start the `api-server` template alongside it to see live data; without it the
app falls back to bundled demo users.

```bash
pnpm test    # vitest + Testing Library
pnpm build   # tsc --noEmit && vite build
pnpm preview # serve the production build
```

## Structure

- `src/routes/` — TanStack Router routes (`/`, `/users`)
- `src/api/client.ts` — TanStack Query hooks + login POST against `VITE_API_URL`
- `src/types.ts` — zod wire types; API timestamps are ISO strings (`z.string().datetime()`)
- `src/data/demo.ts` — standalone fallback data (no workspace imports needed)

## Monorepo usage

Scaffold it into `apps/` with `pnpm app:new vite-react [name]` — `@myapp/*` imports resolve
via `workspace:*` deps through `node_modules` → each package's `exports` (`types` → `src`,
`import` → `dist/*.mjs`; run `pnpm build` once first — turbo `dev` does this via `^build`).
In standalone mode the scaffolder vendors the `@myapp/*` sources into `vendor/` instead,
with tsconfig `paths` pointing at them.
