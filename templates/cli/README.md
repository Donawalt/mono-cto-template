# cli template

Node.js command-line tool: a `commander` program with a shebang `bin` entry, built
to dual ESM/CJS by tsup, with pure testable core logic.

## Run

```bash
pnpm create-from-template cli ../my-cli   # from the monorepo root
cd ../my-cli
pnpm install
pnpm dev          # tsup --watch
```

```bash
pnpm build        # tsup → dist/ (index.js ESM with shebang, index.cjs CJS, .d.ts)
pnpm test         # vitest
node dist/index.js --help
node dist/index.js hello Ada
node dist/index.js init "My App" --write
```

## Structure

- `src/index.ts` — CLI entry (commander wiring, shebang, `program.parseAsync`)
- `src/core.ts` — pure logic (`greet`, `planProject`), imported by the entry and unit-tested
- `tests/` — vitest suites for the core logic

Rename the `bin` key (`myapp`) and the `myapp` package name in `package.json` to your
tool's name.
