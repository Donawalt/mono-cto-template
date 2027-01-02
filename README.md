# MyApp Universal Monorepo Template

A **production-ready TypeScript monorepo** (pnpm + Turborepo) with 9 shared packages,
end-to-end type safety via shared Zod 4 contracts, a hardened security baseline, and 9 runnable
templates (bedrock-sage is paused). `apps/` ships empty — scaffold the apps you need from
`templates/` with `pnpm app:new`.

## 📑 Table of Contents

- [Quick Start](#-quick-start)
- [What You Can Build](#-what-you-can-build)
- [Packages](#-packages)
- [Templates](#-templates)
- [Commands Reference](#-commands-reference)
- [Health & Dependency Tooling](#-health--dependency-tooling)
- [Documentation](#-documentation)
- [For AI Agents](#-for-ai-agents)
- [Security](#-security)
- [Next Steps](#-next-steps)

## 🚀 Quick Start

```bash
git clone <your-repo-url> my-project
cd my-project
pnpm install        # install all workspace dependencies
pnpm dev            # generate types + start all packages (web on :3000)
```

Verify everything is healthy:

```bash
pnpm doctor         # env, lockfile, and template integrity checks
pnpm test && pnpm lint && pnpm type-check
```

Start a new project from a template (standalone):

```bash
pnpm create-from-template api-server ../my-api   # or vite-react | astro | sanity-cms | nextjs-app | expo-app | cli | extension | library
cd ../my-api && pnpm install && pnpm dev
```

To use a template **inside this monorepo**, scaffold it into `apps/` (working apps live there;
`templates/` stays pristine):

```bash
pnpm app:new api-server my-api   # -> apps/my-api, a workspace member
pnpm install && pnpm turbo run dev --filter=my-api
```

Scaffolded apps are automatically part of the root pipeline — `pnpm dev`, `pnpm build`,
`pnpm lint`, `pnpm type-check`, and `pnpm test` all include everything in `apps/`.
Scope a command to one app with `pnpm turbo run <task> --filter=<app-name>`
(see [apps/README.md](./apps/README.md#commands-pipeline)).

## 🎯 What You Can Build

| Project type                              | Start from                                                                                   | Compose with                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Fullstack product / SaaS / e-commerce app | `nextjs-app` (App Router, server actions, Drizzle)                                           | `@myapp/db`, `@myapp/server-utils`, `@myapp/types`           |
| SPA frontend                              | `vite-react` + `api-server`                                                                  | `@myapp/ui`, `@myapp/hooks`, `@myapp/tokens`                 |
| E-commerce / marketplace                  | `api-server` (catalog/cart/Stripe checkout/orders) + `vite-react` or `nextjs-app` storefront | `@myapp/db`, `@myapp/types` API contracts                    |
| CMS-driven site / blog                    | `astro` + `sanity-cms`                                                                       | `@myapp/types/sanity` (shared studio↔site schemas)           |
| Mobile app (iOS/Android/web)              | `expo-app` + `api-server`                                                                    | `@myapp/types` API contracts                                 |
| API product / backend-only                | `api-server` standalone                                                                      | `@myapp/server-utils`, `@myapp/db` — host anywhere Hono runs |
| CLI tool / internal software              | `cli`                                                                                        | tsup + commander                                             |
| Browser extension                         | `extension` (MV3)                                                                            | Vite + React popup/options/background/content                |
| NPM library / SDK                         | `library`                                                                                    | tsup + attw/publint + changesets                             |
| WordPress                                 | `bedrock-sage` (**paused**)                                                                  | —                                                            |

## 📦 Packages

```
packages/
├── @myapp/types/         # Single source of truth: zod schemas + API contracts (imports nothing)
├── @myapp/schema/        # Schema builder + codegen CLI (generates into types/src/generated)
├── @myapp/db/            # Drizzle ORM schema + multi-database factory (postgres/mysql/sqlite)
├── @myapp/server-utils/  # jose HS256 JWTs, scrypt hashing, AppError pipeline, redacted logger,
│                         # allowlisted query builders (server-only)
├── @myapp/lib/           # Universal utilities (browser + node)
├── @myapp/utils/         # Client utilities: DOM, string, events, storage, validation, DOMPurify sanitize
├── @myapp/tokens/        # Design tokens + Tailwind config source
├── @myapp/ui/            # React component library (Button, Card, Input, Layout)
├── @myapp/hooks/         # React hooks (scroll, state, dom)
```

**Communication rule:** types flow down, never up. `@myapp/types` owns the contracts; every other
package and template imports from it. Server auth/crypto/errors live only in `@myapp/server-utils`.

## 🎨 Templates

| Template         | What it is                                                                                                                                                                                                                   | Run it                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **api-server**   | Hono REST + OpenAPI (spec generated from `@myapp/types` zod schemas), Swagger UI at `/docs`, jose+scrypt auth, rate limiting, Dockerfile, tests. Server-agnostic: Node/Bun/Deno/Cloudflare Workers/Vercel/Netlify/AWS Lambda | `pnpm create-from-template api-server ../my-api`      |
| **vite-react**   | React 18 + Vite + TanStack Router/Query + Tailwind + Lenis, progressive-enhancement friendly, tests                                                                                                                          | `pnpm create-from-template vite-react ../my-app`      |
| **astro**        | Astro 7 static site, content layer, `astro:env`, Sanity content demo                                                                                                                                                         | `pnpm create-from-template astro ../my-site`          |
| **sanity-cms**   | Sanity Studio v4 with blog/portfolio/settings schemas, typed client (`useCdn: false`, `perspective: 'published'`)                                                                                                            | `pnpm create-from-template sanity-cms ../my-studio`   |
| **nextjs-app**   | Next.js 14 App Router fullstack: server actions, jose session cookies, Drizzle via `@myapp/db`, `/api/health`                                                                                                                | `pnpm create-from-template nextjs-app ../my-app`      |
| **expo-app**     | Expo SDK 52 + expo-router mobile app (iOS/Android/web), typed API client to `api-server`                                                                                                                                     | `pnpm create-from-template expo-app ../my-mobile`     |
| **cli**          | Node.js CLI: commander program, tsup dual ESM/CJS shebang bin, vitest                                                                                                                                                        | `pnpm create-from-template cli ../my-cli`             |
| **extension**    | Chrome/Edge MV3 extension: Vite + React popup/options, background worker, content script, zod messages                                                                                                                       | `pnpm create-from-template extension ../my-extension` |
| **library**      | Publishable TS package: tsup dual ESM/CJS, attw/publint checks, changesets                                                                                                                                                   | `pnpm create-from-template library ../my-lib`         |
| **bedrock-sage** | WordPress Bedrock + Sage — **paused**, kept for later                                                                                                                                                                        | —                                                     |

Every non-paused template is verified in CI: scaffold → install → test → build → boot smoke.
Each ships `README.md`, `QUICK_START.md`, `INTEGRATION_CHECKLIST.md`, `SECURITY.md`.

## 🔧 Commands Reference

### Development

```bash
pnpm dev              # types:generate + sanity:generate + turbo dev (packages + apps/*)
pnpm dev:watch        # types:watch + turbo dev
pnpm types:generate   # schema -> types/src/generated
pnpm types:watch      # watch schemas, auto-regenerate
pnpm turbo run <task> --filter=<app-name>   # scope any task to one app in apps/
```

### Quality gates (run before every PR)

```bash
pnpm test             # vitest, all workspace projects
pnpm lint             # ESLint 9 flat config, all packages
pnpm type-check       # tsc --noEmit, packages + templates
pnpm build            # turbo build
pnpm format           # prettier --write
pnpm knip             # unused deps/exports detection
```

### Database / schema

```bash
pnpm schema:generate  # regenerate API contracts from schemas
pnpm sanity:generate  # regenerate Sanity schemaTypes (default: templates/sanity-cms/schemaTypes/generated; --output to target a scaffolded studio)
pnpm migrate:create   # new SQL migration file
pnpm migrate:run      # apply migrations
```

### Templates

```bash
pnpm create-from-template <name> <destination>
```

### Design system (Canon DS)

```bash
pnpm ds:add   # merge canon-ds-template into packages/ as @canon/* (see docs/DESIGN_SYSTEM.md)
```

`ds:add` runs the canon scaffolder via `scripts/ds-add.mjs` (see `docs/DESIGN_SYSTEM.md`).
`ds:add` runs `node scripts/ds-add.mjs`, which runs the canon scaffolder in `--merge` guest mode (`--dir=. --merge --defaults --force`) and then syncs canon's `scripts/lib` helpers into `scripts/lib/` and pins the `@canon/*` packages to the canon template's own catalog versions.
Set `CANON_TEMPLATE_DIR` to a local clone of `canon-ds-template` with `--merge` support (PR #15) when it is not a sibling directory.
After the merge, `dev`/`build` run `pnpm tokens:build && pnpm ai:build` before turbo (appended by
the merge; add explicitly if your scaffolder version does not). Full contract:
[docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md).

## 🩺 Health & Dependency Tooling

```bash
pnpm doctor           # env vs engines, lockfile drift, workspace:* sanity, template integrity
pnpm deps:check       # human-readable outdated-dependency table (majors flagged as breaking-risk)
pnpm deps:check:json  # machine-readable report for CI / AI agents
pnpm deps:update      # apply minor/patch only (catalog bumps in pnpm-workspace.yaml), never majors
pnpm deps:audit       # vulnerability report (CI fails on high/critical)
```

Dependency policy: bump shared versions once in the `catalogs` section of `pnpm-workspace.yaml`;
Dependabot opens weekly grouped minor/patch PRs; major upgrades are manual and changelog-reviewed.

## 📖 Documentation

| Document                                       | Audience           | Read when                                                                    |
| ---------------------------------------------- | ------------------ | ---------------------------------------------------------------------------- |
| [GETTING_STARTED.md](./GETTING_STARTED.md)     | New developers     | First 30 minutes                                                             |
| [ARCHITECTURE.md](./ARCHITECTURE.md)           | Developers, agents | Understanding package boundaries & build pipeline                            |
| [COMMUNICATION.md](./COMMUNICATION.md)         | Full-stack devs    | Designing client↔server contracts                                            |
| [DEPLOYMENT.md](./DEPLOYMENT.md)               | DevOps, developers | Shipping to Vercel/Netlify/Cloudflare/Railway/Render/AWS/Infomaniak/Scaleway |
| [SECURITY.md](./SECURITY.md)                   | Everyone           | Before writing auth, handling user data, or deploying                        |
| [TRANSPARENCY.md](./TRANSPARENCY.md)           | Everyone           | Compliance / data-handling questions                                         |
| [IDE_SETUP.md](./IDE_SETUP.md)                 | New developers     | Configuring VS Code                                                          |
| [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | App developers, agents | Consuming the Canon design system (`pnpm ds:add`, `@canon/*`)              |
| [DOCUMENTATION_MAP.md](./DOCUMENTATION_MAP.md) | Everyone, agents   | Navigating all docs + doc conventions                                        |

Full index with journeys and conventions: [DOCUMENTATION_MAP.md](./DOCUMENTATION_MAP.md).
Package and template READMEs live next to the code (`packages/*/README.md`, `templates/*/README.md`).

## 🤖 For AI Agents

- **Machine-readable health data:** `pnpm deps:check:json`, `pnpm doctor`, `pnpm deps:audit` — consume
  these instead of parsing prose.
- **Typed context, not scraping:** contracts live in `packages/types/src` (Zod). API routes in the
  api-server template expose a generated OpenAPI spec at `/api/spec`.
- **Navigation map:** start at [DOCUMENTATION_MAP.md](./DOCUMENTATION_MAP.md), then
  [ARCHITECTURE.md](./ARCHITECTURE.md) for ownership rules.
- **Ownership rules:** never add auth/crypto/sanitization outside `@myapp/server-utils`; never edit
  `routeTree.gen.ts` or `packages/types/src/generated` by hand (both generated/ignored); contracts go
  in `@myapp/types`.
- **Verification before claiming done:** `pnpm test && pnpm lint && pnpm type-check && pnpm build`.

## 🔒 Security

Baseline is hardened (see [SECURITY.md](./SECURITY.md)): signed HS256 JWTs via `jose` (never
jsonwebtoken), scrypt password hashing with `timingSafeEqual`, DOMPurify instead of regex
sanitizers, generic client-facing errors with server-side logging, redacted structured logs,
allowlisted SQL sort/field builders, no secrets in git (`.env*` ignored, `.env.example` only).
Report vulnerabilities via the process in [SECURITY.md](./SECURITY.md).

## 🎯 Next Steps

1. Read [GETTING_STARTED.md](./GETTING_STARTED.md)
2. Pick a template above and scaffold your project
3. Define domain schemas in `packages/schema/src/schemas/` → `pnpm types:generate`
4. Keep `pnpm doctor` green and CI passing

---

**Built for production, designed for developers and agents.**
