# Documentation Map

The single index for every document in this repo — for humans and AI agents.

## How to use this map

- **Humans:** find your journey below, read the docs in order.
- **AI agents:** read [ARCHITECTURE.md](./ARCHITECTURE.md) for ownership rules, then the doc for the
  task at hand. Use `pnpm deps:check:json` / `pnpm doctor` for machine-readable state instead of
  parsing prose.

## 📑 Document Index

### Root docs

| Document                                   | Audience                      | Read when                          | Key sections                                                                                                                                                                                                       |
| ------------------------------------------ | ----------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [README.md](./README.md)                   | Everyone                      | First contact                      | Quick start, project types, commands, AI-agent guide                                                                                                                                                               |
| [GETTING_STARTED.md](./GETTING_STARTED.md) | New developers                | First 30 minutes                   | Installation, workflow, migrations, testing, troubleshooting                                                                                                                                                       |
| [ARCHITECTURE.md](./ARCHITECTURE.md)       | Developers, agents            | Before changing structure          | Package responsibilities, dependency graph, build pipeline, ownership rules                                                                                                                                        |
| [COMMUNICATION.md](./COMMUNICATION.md)     | Full-stack developers         | Designing APIs                     | API contract structure, client/server patterns, authentication                                                                                                                                                     |
| [SCHEMA_BRIDGE.md](./SCHEMA_BRIDGE.md)     | Full-stack developers, agents | Mixing Sanity content with DB data | Schema ownership, codegen, cross-source refs, hexagonal composition                                                                                                                                                |
| [DEPLOYMENT.md](./DEPLOYMENT.md)           | Developers, DevOps            | Shipping to production             | Per-template deploy recipes (all 9 templates) + platform guides (Vercel, Netlify, Cloudflare, Railway, Render, AWS, DO, Infomaniak, Scaleway) + stores/registries (npm, EAS, Chrome Web Store, Sanity), checklists |
| [SECURITY.md](./SECURITY.md)               | Everyone                      | Before auth/data/deploy work       | Auth, API security, data protection, incident response                                                                                                                                                             |
| [TRANSPARENCY.md](./TRANSPARENCY.md)       | Everyone                      | Compliance questions               | Code/data transparency, GDPR/CCPA notes                                                                                                                                                                            |
| [IDE_SETUP.md](./IDE_SETUP.md)             | New developers                | Editor configuration               | VS Code settings, extensions, debugging                                                                                                                                                                            |
| [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | App developers, agents  | Adding/consuming the Canon DS      | `pnpm ds:add`, `CANON_TEMPLATE_DIR`, `@canon/*` deps, import order, Tailwind v3 prebuilt CSS, registry path                                                                                                    |

### Package docs (next to the code)

| Package               | Doc                                         | Owns                                                       |
| --------------------- | ------------------------------------------- | ---------------------------------------------------------- |
| `@myapp/types`        | [README](./packages/types/README.md)        | Zod schemas, API contracts — single source of truth        |
| `@myapp/schema`       | [README](./packages/schema/README.md)       | Schema builder + codegen CLI                               |
| `@myapp/db`           | [README](./packages/db/README.md)           | Drizzle schema, multi-DB factory                           |
| `@myapp/server-utils` | [README](./packages/server-utils/README.md) | jose JWT, scrypt, errors, redacted logging, query builders |
| `@myapp/lib`          | [README](./packages/lib/README.md)          | Universal utilities                                        |
| `@myapp/utils`        | [README](./packages/utils/README.md)        | Client utilities + DOMPurify sanitize                      |
| `@myapp/tokens`       | [README](./packages/tokens/README.md)       | Design tokens + Tailwind source                            |
| `@myapp/ui`           | [README](./packages/ui/README.md)           | React components                                           |
| `@myapp/hooks`        | [README](./packages/hooks/README.md)        | React hooks                                                |
| `apps/`               | [README](./apps/README.md)                  | Working apps scaffolded from templates (`pnpm app:new`)    |

### Template docs (each template ships the same four)

| Template     | Entry point                                  | Status                            |
| ------------ | -------------------------------------------- | --------------------------------- |
| api-server   | [README](./templates/api-server/README.md)   | active — Hono REST + OpenAPI      |
| vite-react   | [README](./templates/vite-react/README.md)   | active — React 18 SPA             |
| astro        | [README](./templates/astro/README.md)        | active — Astro 7 static site      |
| sanity-cms   | [README](./templates/sanity-cms/README.md)   | active — Sanity Studio v4         |
| nextjs-app   | [README](./templates/nextjs-app/README.md)   | active — Next.js 14 fullstack app |
| expo-app     | [README](./templates/expo-app/README.md)     | active — Expo SDK 52 mobile app   |
| cli          | [README](./templates/cli/README.md)          | active — Node.js CLI tool         |
| extension    | [README](./templates/extension/README.md)    | active — MV3 browser extension    |
| library      | [README](./templates/library/README.md)      | active — tsup package             |
| bedrock-sage | [README](./templates/bedrock-sage/README.md) | **paused**                        |

Every active template also has `QUICK_START.md` (2–5 min setup), `INTEGRATION_CHECKLIST.md`
(standalone via `pnpm create-from-template` + in-monorepo via `pnpm app:new`), and
`SECURITY.md` (template-specific hardening). `template.config.json` is the machine-readable
manifest of each template (features, deps, scripts) — `pnpm doctor` fails if it drifts from
the template's `package.json`.

## 🧭 Journeys (recommended reading order)

1. **New here (human):** README → GETTING_STARTED → IDE_SETUP → pick a template README
2. **New agent:** README (For AI Agents section) → ARCHITECTURE → task doc → verify with the commands in README
3. **Starting a project from a template:** README "What You Can Build" → template README → `pnpm create-from-template <name> ../dest` (standalone) or `pnpm app:new <name> [app]` (in this monorepo — see [apps/README.md](./apps/README.md#commands-pipeline) for the commands pipeline and `--filter` usage)
4. **Adding a feature end-to-end:** COMMUNICATION (contract in `@myapp/types`) → ARCHITECTURE (ownership + module resolution) → SECURITY (if user data/auth) → test/lint/type-check/build
5. **Shipping:** DEPLOYMENT platform guide → SECURITY checklist → CI green
6. **Maintaining the template itself:** this map → `pnpm doctor` → `pnpm deps:check` → SECURITY

## 🤖 Agent quick reference

| Need                                 | Command / file                                                    |
| ------------------------------------ | ----------------------------------------------------------------- |
| Repo health                          | `pnpm doctor`                                                     |
| Dependency state (machine-readable)  | `pnpm deps:check:json`                                            |
| Vulnerabilities                      | `pnpm deps:audit`                                                 |
| Unused deps/exports                  | `pnpm knip`                                                       |
| Ownership & boundaries               | [ARCHITECTURE.md](./ARCHITECTURE.md)                              |
| API contracts                        | `packages/types/src` (Zod) + `/api/spec` from api-server template |
| Quality gates                        | `pnpm test && pnpm lint && pnpm type-check && pnpm build`         |
| Scaffold a project (standalone)      | `pnpm create-from-template <name> <dest>`                         |
| Scaffold a working app (in-monorepo) | `pnpm app:new <template> [name]` → `apps/<name>`                  |
| Scope a turbo task to one app        | `pnpm turbo run <task> --filter=<app-name>`                       |
| Template manifest (machine-readable) | `templates/<name>/template.config.json`                           |
| Template health / drift              | `pnpm doctor` (template integrity section)                        |

## ✍️ Documentation conventions (for contributors and agents)

1. **One entry point per audience** — every doc states its audience in the first two lines.
2. **Table of contents** in every root doc longer than ~100 lines; anchor links must match heading slugs.
3. **Commands must be real** — only document scripts that exist in `package.json`; verify with
   `pnpm doctor` / CI. Never document removed flags (e.g. `--monorepo`/`--standalone`).
4. **Docs match code** — `template.config.json` feature lists must match the template's actual files;
   `pnpm doctor` checks this drift.
5. **No stale product names** — the repo is `mono-cto-template` (old `mono-cto-template` references were renamed).
6. **Pausing, not deleting** — paused templates (bedrock-sage) keep their docs, marked **paused**, and are
   excluded from the scaffolder and CI matrix.
7. **AI-readable outputs** — prefer `--json` flags for anything an agent consumes.
8. **Links are relative Markdown links** to files that exist; check with `pnpm format` + CI.
