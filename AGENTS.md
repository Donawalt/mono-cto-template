# AGENTS.md — rules for AI agents working in this repo

This file is the entry point for any agent (or human) modifying `mono-cto-template`.
Read it fully before editing. When in doubt, run `pnpm doctor` and the verification gates below.

## What this repo is

A production-ready TypeScript monorepo template (pnpm + Turborepo): 9 shared packages in
`packages/`, runnable project templates in `templates/`, dependency/health tooling in `scripts/`.
Docs index: [DOCUMENTATION_MAP.md](./DOCUMENTATION_MAP.md).

## Ownership rules (hard boundaries)

1. **`packages/types` is the single source of truth for contracts.** Zod schemas and API
   contracts are defined there and only there. Everything else imports from it; nothing imports up.
2. **Auth, crypto, password hashing, error pipeline, logging, and SQL query builders live only in
   `packages/server-utils`.** Never re-implement them in templates or apps. Auth = jose HS256 JWTs
   - scrypt + `timingSafeEqual`. Never add `jsonwebtoken`/`bcryptjs`.
3. **Sanitization = DOMPurify** (`packages/utils`), input validation = Zod. Never regex-sanitize HTML.
4. **`templates/` are consumers** of the packages, never owners of shared logic. Templates must be
   scaffoldable standalone (`pnpm create-from-template <name> <dest>`); the scaffolder vendors
   `@myapp/*` deps automatically — keep `workspace:*` in template package.json files. Working copies
   live in `apps/` (`pnpm app:new <template> [name]`); `apps/*` are workspace members.
5. **Never hand-edit generated files**: router-generated route trees (`routeTree.gen.ts`),
   `packages/types/src/generated/`, `packages/db/src/generated/`. They are gitignored/regenerated.
6. **paused ≠ deleted**: `templates/bedrock-sage` is paused — do not modify it, do not scaffold it.
7. **Design system (Canon DS)**: `pnpm ds:add` (`scripts/ds-add.mjs`) merges `canon-ds-template`
   (`--merge` guest mode, via `CANON_TEMPLATE_DIR`) into `packages/` as `@canon/*`; canon owns
   `packages/tokens` and `packages/ui` (the `@myapp` stubs there are replaced). `packages/tokens/tokens/*.json` is the
   brand source of truth — semantic tokens only, never hardcode hex values anywhere. Namespace map:
   `@myapp/*` = this repo's app packages, `@canon/*` = design-system packages. DS consumption
   contract: [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md).

## Commands (use these exact ones)

```bash
pnpm install            # after any package.json change (updates pnpm-lock.yaml)
pnpm dev                # types:generate + watch builds (packages; apps/ is empty until you scaffold with pnpm app:new)
pnpm test               # vitest, all workspace projects
pnpm lint               # ESLint 9 flat config, all packages
pnpm type-check         # tsc --noEmit across packages + templates
pnpm build              # turbo build
pnpm doctor             # env/lockfile/template integrity health check
pnpm deps:check         # outdated deps (human table; majors = breaking-risk)
pnpm deps:check:json    # machine-readable report — prefer this in agents
pnpm deps:update        # apply minor/patch only; majors are manual
pnpm deps:audit         # vulnerabilities (CI fails on high/critical)
pnpm knip               # unused deps/exports
pnpm create-from-template <name> <destination>   # standalone project
pnpm app:new <template> [name]                    # working app in apps/ (auto-included in the
                                                  # root pipeline; scope with pnpm turbo run <task> --filter=<name>)
pnpm ds:add               # merge the Canon design system into packages/ as @canon/*
                          # (CANON_TEMPLATE_DIR overrides the default ../canon-ds-template path)
```

Dependency rule: bump shared versions once in the `catalogs` section of `pnpm-workspace.yaml`.
Never add a runtime dependency without updating the lockfile (`pnpm install`).

## Conventions

- Strict TypeScript everywhere; clean code; minimal diffs; no comments unless they explain a
  non-obvious security or ownership decision.
- Tests alongside code (vitest); every template must keep at least one passing smoke test.
- Docs: audience in the first two lines, TOC for long docs, only real commands, relative Markdown
  links that resolve. See the conventions section in [DOCUMENTATION_MAP.md](./DOCUMENTATION_MAP.md).
- Git: one `vibe/<slug>-<suffix>` branch per task, focused commits, one draft PR per task.
  Stage files by path, never `git add -A`.

## Verification gates (must pass before claiming done)

```bash
pnpm test && pnpm lint && pnpm type-check && pnpm build && pnpm doctor
```

CI must be green: `build`, `deps`, and the per-template matrix jobs (scaffold → install → test → build → boot smoke).

## Known caveats (don't "fix" blindly)

- `templates/api-server` uses an in-memory store when `DATABASE_URL` is unset — dev/demo only;
  it logs a warning at startup. Real projects use `@myapp/db` (Drizzle).
- Its rate limiter is in-memory per instance; on serverless/multi-instance hosts plug a KV/Redis
  store into `rateLimit({ store })`.
- Schema DSL (`packages/schema`) generates API contracts; DB-derived validators come from
  `drizzle-zod` in `packages/db`. Use the DSL for contracts, drizzle-zod for table-level validation.
- CI's `templates` matrix scaffolds each active template standalone → install → test → build
  → boot smoke (expo-app and library have no boot smoke). Root `pnpm build` excludes
  `sanity-cms` (needs `SANITY_STUDIO_PROJECT_ID`); if you scaffold it under another name,
  build it explicitly with the env set.
- `apps/<app>` resolves `@myapp/*` via `node_modules` → package `exports` (`types` → `src`,
  `import` → `dist/*.mjs`) — see ARCHITECTURE.md "How `@myapp/*` resolves". `create-app.sh`
  strips the vendor tsconfig `paths`; don't re-add paths that escape the app dir (breaks tsx).
- `pnpm sanity:generate` writes to `templates/sanity-cms/schemaTypes/generated` by default
  (gitignored); use `-- --output apps/<studio>/schemaTypes/generated` for a scaffolded studio.
