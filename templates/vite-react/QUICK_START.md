# QUICK_START — vite-react

```bash
pnpm create-from-template vite-react ../my-app
cd ../my-app
cp .env.example .env.local
pnpm install
pnpm dev
```

Open http://localhost:3000. Routes: `/` (login form POSTing to the API) and
`/users` (TanStack Query list). Run the `api-server` template on port 3000
for live data; otherwise demo users are shown.

Tests: `pnpm test`. Production build + preview: `pnpm build && pnpm preview`.
