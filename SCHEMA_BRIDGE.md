# Schema Bridge — Sanity ↔ Database

Design doc for applications that mix Sanity CMS content with relational database data, using one
schema language (Zod) at every boundary. Audience: full-stack developers and AI agents designing
or extending an app in this monorepo. Read [ARCHITECTURE.md](./ARCHITECTURE.md) first for ownership
rules; this doc extends them to the Sanity/DB split.

> Status: **implemented** (vertical slice) — codegen, ports, adapters, composition and tests are in; see "Implemented" notes below. Decisions were agreed with the project owner.

## 📑 Table of Contents

- [Goals & Principles](#goals--principles)
- [Current State & Gap](#current-state--gap)
- [Decision 1 — Hybrid schema ownership](#decision-1--hybrid-schema-ownership)
- [Decision 2 — One schema language: Zod everywhere](#decision-2--one-schema-language-zod-everywhere)
- [Decision 3 — Cross-source references via ids + read-only API](#decision-3--cross-source-references-via-ids--read-only-api)
- [Decision 4 — Query-time composition (hexagonal)](#decision-4--query-time-composition-hexagonal)
- [Proposed repo layout](#proposed-repo-layout)
- [Codegen design](#codegen-design)
- [TDD plan](#tdd-plan)
- [Migration of existing code](#migration-of-existing-code)
- [Decisions log & open questions](#decisions-log--open-questions)

## Goals & Principles

- **One schema language:** Zod schemas in `packages/types` are the single source of truth for
  contracts. Everything else (API contracts, Drizzle validators, Sanity schemaTypes) is _derived_.
- **No hand-mirrored schemas:** today `templates/sanity-cms/schemaTypes/*.ts` and
  `packages/types/src/sanity/*.ts` duplicate each other by hand. That drift is the bug this doc fixes.
- **Hexagonal architecture:** the domain depends on ports (`ContentRepository`, `DbRepository`),
  never on Sanity or Drizzle directly. Adapters live at the edges (`apps/*`, `packages/db`).
- **Clean code / craftsmanship:** small derived artifacts, explicit ownership, no clever codegen
  magic; generated files are gitignored and regenerated, never hand-edited (existing rule).
- **TDD:** every schema and boundary has a test that fails when the contract changes.
- **No data duplication:** Sanity and Postgres never store the same fact. Cross-source links are
  ids, resolved at query time.

## Current State & Gap

- `packages/types/src/sanity/` hand-writes Zod mirrors of the Sanity schemas
  (`sanityPostSchema`, `sanityAuthorSchema`, `sanityCategorySchema`).
- `templates/sanity-cms/schemaTypes/` defines the same shapes with `defineType`/`defineField`.
- `templates/astro/src/lib/sanity.ts` already parses GROQ results with the Zod schemas — the right
  runtime pattern, kept as the safety net (the Content Lake is schemaless; Studio schema only
  constrains editing).
- `packages/schema` codegen already generates API contracts into `packages/types/src/generated`.
  Same CLI pattern can emit Sanity schemaTypes.

## Decision 1 — Hybrid schema ownership

| Data kind                           | Examples                              | Schema owner                                                                                 | App-side contract                                                          |
| ----------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Shared domain data (also in DB/API) | product, order, user profile, pricing | **Zod in `packages/types`** → codegen emits Sanity schemaTypes + API contracts + drizzle-zod | Zod (generated)                                                            |
| DB-only data                        | sessions, carts, audit logs           | Drizzle table → `drizzle-zod` validators                                                     | drizzle-zod                                                                |
| Pure editorial content              | blog posts, landing pages, settings   | **Sanity `defineType`** in the studio → `sanity schema extract` + codegen derives Zod        | Zod (generated into `packages/types/src/sanity/generated`) + runtime parse |

Rule of thumb: if a fact is stored in both places, it doesn't exist — store it once and reference by id.

## Decision 2 — One schema language: Zod everywhere

- **API:** unchanged — `packages/schema` DSL → Zod contracts (`pnpm types:generate`).
- **DB:** Drizzle tables remain the physical source; `createSelectSchema`/`createInsertSchema`
  (drizzle-zod) derive validators. Never hand-write a second validator for a table.
- **Sanity:** two derived directions, both codegen (see below):
  - Zod → Sanity schemaTypes (for shared domain data living in Sanity).
  - Sanity schema extract → Zod (for editorial content), used at fetch boundaries.
- **Runtime:** every external read is parsed with Zod — GROQ results, API JSON, DB rows. Parse at the
  adapter boundary, return domain types inward. This is what makes "schemaless lake" safe.

## Decision 3 — Cross-source references via ids + read-only API

- A Sanity document never embeds DB rows. It stores a **plain string field holding the DB id**
  (e.g. `productId: z.string().uuid()`), validated by Zod and by the generated Sanity field.
- **Studio custom components** that need DB data (e.g. a product picker input) fetch choices from
  the `api` app's **minimal read-only endpoints** (e.g. `GET /api/catalog/options`), which are
  CORS-allowlisted to the Studio origin and protected by a viewer token. If CORS can't be
  configured, wrap the call in a serverless proxy route — never connect the Studio to the DB
  directly (credential leak). This follows Sanity's official "Query APIs from your Custom Inputs"
  guide.
- The Studio component stores only the selected id in the document.

## Decision 4 — Query-time composition (hexagonal)

```
Browser/SSR → app (scaffolded into `apps/`, e.g. `pnpm app:new astro site`)
                 │  calls application service
                 ▼
        ┌─────────────────────┐
        │  ApplicationService │  composes view-models, owns "join" logic
        │  (ports: ContentRepo│  e.g. postView = { ...sanityPost, product: dbProduct }
        │         DbRepo)     │
        └───────┬─────┬───────┘
                │     │
        ┌───────▼──┐ ┌▼──────────┐
        │ Sanity    │ │ Drizzle    │   adapters parse with Zod at the boundary
        │ adapter   │ │ adapter    │
        │ (GROQ)    │ │ (packages/ │
        └───────────┘ │  db)       │
                      └────────────┘
```

- Ports are TypeScript interfaces in `packages/types` (or a `packages/ports` slice); adapters are
  injected (factory functions taking a client), so services are unit-testable with fakes.
- GROQ cannot join across Content Lake and Postgres, so composition happens in the application
  service: fetch Sanity doc, read its `productId`, fetch DB row, return one typed view-model.
- No webhooks, no projections, no duplicated rows. Revalidation is the app's concern (ISR/webhooks
  for Sanity are orthogonal and can be added later without changing contracts).

## Proposed repo layout

```
packages/
├── types/src/
│   ├── sanity/            # hand-written: shared sanity helpers (client factory, GROQ consts)
│   ├── sanity/generated/  # gitignored: zod derived from studio schema extract (editorial)
│   └── generated/         # existing: API contracts from packages/schema
├── schema/src/
│   ├── ...                # existing DSL → API contracts
│   └── codegen/sanity.ts  # NEW: zod → defineType/defineField emitters (shared domain types)
apps/                      # ships empty (README only); working apps are scaffolded via pnpm app:new
└── sanity/                # e.g. `pnpm app:new sanity-cms sanity` — the Studio
    ├── schemaTypes/      # generated (shared types) + hand-written (editorial) + custom inputs
    └── components/        # custom input components calling api read-only endpoints
```

## Codegen design

Two new tasks in `packages/schema` (same CLI pattern as the existing generator):

1. **`sanity:generate` (Zod → Sanity):** reads Zod schemas tagged as "content" in
   `packages/types/src/sanity/content.ts`, emits `templates/sanity-cms/schemaTypes/generated/*.ts`
   (default; override with `--output` — e.g. into a scaffolded studio app in `apps/`)
   with `defineField` + mapped `validation` rules (required/min/max/regex/email/url → Rule equivalents).
   Mapping table lives in one file; unsupported Zod features fail loudly at codegen time (no silent
   drops — craftsmanship rule).
2. **`sanity:extract` (Sanity → Zod):** wraps `sanity schema extract` + `sanity typegen`-style
   post-processing into Zod schemas at `packages/types/src/sanity/generated/*.ts`, consumed by
   apps via `@myapp/types/sanity`.

Generated files stay gitignored/regenerated (existing ownership rule #5).

## TDD plan

- **Schema tests:** snapshot tests for codegen output (zod→sanity and sanity→zod); a change in a
  contract must fail a test, not slip through.
- **Boundary tests:** every GROQ query result parsed by its Zod schema (pattern used by
  scaffolded site apps in `apps/`); fixture-based tests with malformed payloads must throw.
- **Contract tests:** API contracts vs zod (already covered by `packages/types` tests).
- **Studio component tests:** custom inputs tested with mocked fetch (vitest), asserting only
  ids are stored.
- **Integration test:** seed a Sanity doc referencing a DB row id; application service resolves the
  composed view-model end-to-end (mock Sanity client + in-memory DB).
- Gates unchanged: `pnpm test && pnpm lint && pnpm type-check && pnpm build && pnpm doctor`.

## Migration of existing code

1. Scaffold the studio with `pnpm app:new sanity-cms sanity` → `apps/sanity` (apps/ ships empty;
   working apps are always scaffolded from templates).
2. Split `packages/types/src/sanity/*.ts` into hand-written helpers vs generated; run
   `pnpm sanity:generate -- --output apps/sanity/schemaTypes/generated` to re-point a scaffolded
   studio at the generated schemas (the template default targets `templates/sanity-cms`).
3. Classify each existing type (post/author/category/settings) as editorial (Sanity-first) — no
   shared types exist yet, so nothing moves to Zod-first initially.

## Decisions log & open questions

| #   | Decision                                                                                    | Status                               |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------------ |
| 1   | Hybrid ownership: Zod-first for DB-shared data, Sanity-first for editorial                  | agreed                               |
| 2   | Zod as the one schema language at every boundary; runtime parsing mandatory                 | agreed                               |
| 3   | Cross-source links = id strings; Studio reads DB via read-only API endpoints only           | agreed                               |
| 4   | Query-time composition in a hexagonal application service; no sync/duplication              | agreed                               |
| 5   | Codegen lives in `packages/schema`, generated output gitignored                             | proposed                             |
| Q   | Which viewer-token/CORS mechanism for Studio→api calls (env-based allowlist vs proxy route) | open — decide when apps/sanity lands |
| Q   | Portable Text body: typed zod schema for blocks (vs `z.array(z.unknown())` today)           | open — nice-to-have, separate PR     |
