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
pnpm turbo run dev --parallel --filter=api --filter=web --filter=site
pnpm turbo run test --filter=api
```

To change a template, edit `templates/<name>` and re-scaffold the app
(`pnpm app:new <name> <app>` into a fresh directory, or port the diff). To ship an app on its
own, use the standalone scaffolder instead: `pnpm create-from-template <name> ../dest`.
