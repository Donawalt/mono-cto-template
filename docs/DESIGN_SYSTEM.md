# Design System (Canon DS) — Consumption Contract

For app developers and AI agents: how a monorepo scaffolded from this template consumes the
Canon design system (`@canon/*` packages). Add the DS to the current repo with one command, then
follow the dependency, import-order, and styling rules below. Prerequisites: pnpm + Node per root
`package.json` engines; run everything from the monorepo root.

## 📑 Table of Contents

- [Adding the DS to a monorepo](#adding-the-ds-to-a-monorepo)
- [Dependencies](#dependencies)
- [Import order](#import-order)
- [React peer range](#react-peer-range)
- [Tailwind decision](#tailwind-decision)
- [Pipeline after ds:add](#pipeline-after-dsadd)
- [External consumers (registry)](#external-consumers-registry)
- [One import surface via @myapp/ui](#one-import-surface-via-myappui)

## Adding the DS to a monorepo

```bash
pnpm ds:add
```

`ds:add` runs the Canon scaffolder in `--merge` guest mode into the current repo:

```bash
node "${CANON_TEMPLATE_DIR:-../canon-ds-template}/scripts/scaffold.mjs" --dir=. --merge --defaults
```

`CANON_TEMPLATE_DIR` points at a local clone of `canon-ds-template` and defaults to
`../canon-ds-template` (a sibling checkout). Set it explicitly when the clone lives elsewhere:

```bash
CANON_TEMPLATE_DIR=/path/to/canon-ds-template pnpm ds:add
```

The merge drops the DS packages (`@canon/tokens`, `@canon/ui`, ...) into `packages/`, which
`pnpm-workspace.yaml` already globs (`packages/*`, `apps/*`) — no workspace edit needed, and the
existing `catalog:` entries (zod, typescript, vite, vitest, ...) are preserved by the merge.

Fallback if `--merge` is not available in your canon-ds-template checkout yet: run the equivalent
command manually from the monorepo root (same effect):

```bash
node "$CANON_TEMPLATE_DIR/scripts/scaffold.mjs" --dir=. --merge --defaults
```

After the merge, run `pnpm install` once so the new `packages/*` members are linked.

## Dependencies

Inside the master monorepo, apps consume the DS via workspace protocol — add to the app's
`package.json`:

```json
{
  "dependencies": {
    "@canon/ui": "workspace:*",
    "@canon/tokens": "workspace:*"
  }
}
```

External consumers (outside the monorepo) install the published copy from a registry instead:
`"@scope/ui": "^x.y.z"` / `"@scope/tokens": "^x.y.z"`, with a registry `.npmrc`:

```ini
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

for GitHub Packages, or `registry=http://<verdaccio-host>:4873/` for a Verdaccio registry.

## Import order

In the app entry point, load styles before any component import:

```typescript
import '@canon/tokens/tokens.css';
import '@canon/ui/styles.css';
// then components:
import { Button } from '@canon/ui'; // or subpaths like '@canon/ui/button'
```

## React peer range

`@canon/ui` declares peer dependency `react ^18.2.0 || ^19.0.0`, which is compatible with this
template's React 18 (`react ^18.3.1`) — no React upgrade is required to consume the DS.

## Tailwind decision

This template ships Tailwind **v3** (`tailwindcss ^3.4.x` + PostCSS in `templates/vite-react`).
The DS therefore ships a **prebuilt stylesheet**: apps import `@canon/ui/dist/styles.css`
(exposed as `@canon/ui/styles.css`), which is plain CSS and works with Tailwind v3 as-is —
no Tailwind v4 upgrade, no `@tailwindcss/vite` plugin, no config change in `templates/vite-react`
or `templates/nextjs-app`. Do not import canon source `styles.css` in v3 apps; use the prebuilt
dist CSS. (If a future template upgrades to Tailwind v4 + `@tailwindcss/vite`, it may switch to
the source `styles.css` instead.)

## Pipeline after ds:add

After `pnpm ds:add`, the root `dev` and `build` scripts are expected to run the DS build steps
before turbo:

```json
"dev": "pnpm tokens:build && pnpm ai:build && pnpm types:generate && pnpm sanity:generate && turbo run dev --parallel",
"build": "pnpm tokens:build && pnpm ai:build && pnpm types:generate && pnpm sanity:generate && turbo run build --filter=!sanity-cms"
```

Canon's `--merge` mode appends `pnpm tokens:build && pnpm ai:build` to `dev`/`build`
automatically. If it does not (older scaffolder), add the two steps explicitly as shown above —
`tokens:build` compiles `packages/tokens` token JSON into `tokens.css`, and `ai:build` builds
the AI/agent-facing package metadata.

## CI (`ds-add` job)

The `ds-add` job in `.github/workflows/ci.yml` scaffolds this repo into /tmp, clones
`canon-ds-template` next to it, runs `CANON_TEMPLATE_DIR=/tmp/canon-ds-template pnpm ds:add`, then
`pnpm install && pnpm build && pnpm doctor`. `canon-ds-template` is private, so the job clones it
with the `CANON_DS_TOKEN` secret (a PAT or GitHub App token with `contents:read` on that repo);
set that secret in this repository's Actions settings. Without the secret the job falls back to
`github.token`, which only works if `canon-ds-template` is public or the Actions token has access.

## External consumers (registry)

The registry-published copy (GitHub Packages or Verdaccio, see [Dependencies](#dependencies))
remains the only path for consumers outside the master monorepo. Workspace `workspace:*`
versions never leave the repo; publish with changesets from the canon template, not from here.

## One import surface via @myapp/ui

Optional but recommended: `packages/ui` (`@myapp/ui`) can re-export canon components so app code
keeps a single import surface:

```typescript
export { Button } from '@canon/ui';
```

Only add these re-exports **after** `pnpm ds:add` has landed (and add `@canon/ui` to
`packages/ui/package.json` dependencies as `workspace:*`) — the base template builds without the
DS, so the re-export must not exist before the merge.
