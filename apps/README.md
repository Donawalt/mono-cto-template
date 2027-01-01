# apps/

Working applications live here. `templates/` stays pristine; each app in `apps/` is a copy of a
chosen template, scaffolded with:

```bash
pnpm app:new <template> [name]   # e.g. pnpm app:new api-server my-api -> apps/my-api
```

`apps/*` are workspace members (see `pnpm-workspace.yaml`), so their `workspace:*` deps resolve
against `packages/` — no vendoring needed. Run them with turbo filters:

```bash
pnpm install
pnpm turbo run dev --parallel --filter=my-api --filter=my-app
pnpm turbo run test --filter=my-api
```

## Commands pipeline

Because `apps/*` is a workspace glob in `pnpm-workspace.yaml`, every scaffolded app is
automatically part of the root pipeline — no registration step needed:

| Root command | Covers |
| --- | --- |
| `pnpm dev` | `turbo run dev --parallel` over packages **and** all apps in `apps/` |
| `pnpm build` | `turbo run build` over packages + apps (sanity-cms excluded: needs `SANITY_STUDIO_PROJECT_ID`) |
| `pnpm lint` / `pnpm type-check` | `turbo run lint` / `type-check` over packages + apps |
| `pnpm test` | vitest projects `packages/*` + `apps/*/vitest.config.ts` |

Scope any turbo task to one app with `--filter=<app-name>` (the name passed to
`pnpm app:new`, i.e. the package name):

```bash
pnpm turbo run dev --filter=my-api
pnpm turbo run build --filter=my-api
pnpm turbo run test --filter=my-api
pnpm turbo run lint --filter=my-api
pnpm turbo run type-check --filter=my-api
```

Combine filters to run several apps: `--filter=my-api --filter=my-app`.

To change a template, edit `templates/<name>` and re-scaffold the app
(`pnpm app:new <name> <app>` into a fresh directory, or port the diff). To ship an app on its
own, use the standalone scaffolder instead: `pnpm create-from-template <name> ../dest`.
