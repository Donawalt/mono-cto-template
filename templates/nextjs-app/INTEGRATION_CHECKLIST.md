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
