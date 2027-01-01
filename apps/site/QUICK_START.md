# QUICK_START — astro

```bash
pnpm create-from-template astro ../my-site
cd ../my-site
pnpm install
pnpm dev
```

Open http://localhost:4321 — the welcome post renders without JS. Add
`SANITY_PROJECT_ID` to `.env` to also list Sanity posts. `pnpm build && pnpm preview`
serves the static build.
