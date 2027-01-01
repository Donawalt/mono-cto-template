# library template

Publishable TypeScript library: tsup builds dual ESM/CJS with `.d.ts`,
`attw` + `publint` verify the pack, changesets manage versions.

## Run

```bash
pnpm create-from-template library ../my-lib   # from the monorepo root
cd ../my-lib
pnpm install
pnpm dev        # tsup --watch
```

```bash
pnpm build        # tsup → dist/ (index.js ESM, index.cjs CJS, index.d.ts)
pnpm test         # vitest
pnpm pack:check   # attw --pack + publint
pnpm publish:dry  # npm publish --dry-run
```

Versioning: `pnpm changeset` → commit the changeset → CI/release bumps via
`pnpm changeset version`.
