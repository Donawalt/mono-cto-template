# @myapp/schema

Schema builder + code generation CLI. Define tables once; generate TypeScript types, Zod
validators, API types, Drizzle schemas, and mock data.

## Usage

```bash
pnpm types:generate   # one-shot generation into packages/types/src/generated
pnpm types:watch      # watch mode (dev)
pnpm migrate:create   # scaffold a SQL migration file
pnpm migrate:run      # apply migrations
```

Schemas live in `src/schemas/` and are registered via `defineTable` + `schemaBuilder`.
Generated output is gitignored — never hand-edit `packages/types/src/generated`.

## Ownership

This package owns schema definitions and codegen only. Contracts consumed by client and server
are exported through `@myapp/types`.
