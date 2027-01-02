# Integration Checklist — nextjs-app Template

One supported flow: scaffold standalone with `pnpm create-from-template nextjs-app ../my-app`, or scaffold it into `apps/` with `pnpm app:new nextjs-app [name]` to use it inside this monorepo.

## Option A: Standalone App

```bash
pnpm create-from-template nextjs-app ../my-app
cd ../my-app
cp .env.example .env.local   # set AUTH_SECRET (min 32 chars)
pnpm install
pnpm dev
```

The scaffolder vendors `@myapp/*` workspace deps into `vendor/` automatically.

## Option B: Monorepo Integration

```bash
pnpm app:new nextjs-app web   # -> apps/web, a workspace member
pnpm install
pnpm turbo run dev --filter=web
```

`workspace:*` deps resolve against `packages/` — no vendoring needed.

## Checklist

- [ ] `AUTH_SECRET` set (min 32 chars) in `.env.local`
- [ ] `DATABASE_URL` set if you want Drizzle instead of the in-memory store
- [ ] `pnpm test` green
- [ ] `pnpm build` green

## Design System (Canon DS)

- [ ] From the monorepo root, run `pnpm ds:add` (merges `@canon/*` into `packages/`; set
      `CANON_TEMPLATE_DIR` if the canon-ds-template clone is not a sibling directory)
- [ ] Add `"@canon/ui": "workspace:*"` and `"@canon/tokens": "workspace:*"` to this app's package.json
- [ ] Import styles first in the root layout: `import '@canon/tokens/tokens.css'; import '@canon/ui/styles.css';`
      (prebuilt dist CSS — no Tailwind upgrade needed)
- [ ] Full contract: [docs/DESIGN_SYSTEM.md](../../docs/DESIGN_SYSTEM.md)
