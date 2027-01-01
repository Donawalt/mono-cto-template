# QUICK_START — nextjs-app

```bash
pnpm create-from-template nextjs-app ../my-app
cd ../my-app
cp .env.example .env.local   # set AUTH_SECRET (min 32 chars)
pnpm install
pnpm dev                     # http://localhost:3000
```

Verify: `pnpm test`, then `pnpm build && pnpm start` and open http://localhost:3000/api/health.

Set `DATABASE_URL` to switch from the in-memory user service to Drizzle (`@myapp/db`).
