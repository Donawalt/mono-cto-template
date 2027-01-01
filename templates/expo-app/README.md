# expo-app template

Expo SDK 52 + expo-router mobile app — iOS, Android, and web from one codebase,
wired to the `api-server` template's REST endpoints through shared zod contracts.

## Stack

- **Expo SDK 52 / React Native 0.76** with **expo-router** file-based routing (`app/`)
- **API client** — `src/lib/api.ts` calls `apiBaseUrl()` (from `EXPO_PUBLIC_API_URL`,
  default `http://localhost:3000`) using the endpoint constants and zod validators from
  `@myapp/types`. Errors throw a typed `ApiError`.
- **Tests** — vitest (node env) with mocked `fetch`; pure helpers in `src/lib/format.ts`.

## Run

```bash
pnpm create-from-template expo-app ../my-mobile   # from the monorepo root
cd ../my-mobile
cp .env.example .env        # point EXPO_PUBLIC_API_URL at your api-server
pnpm install
pnpm start                  # scan the QR code with Expo Go, or press a/w/i
```

```bash
pnpm test                   # vitest: api client + format helpers
pnpm build                  # expo export --platform web -> dist/ (static web build)
pnpm type-check             # tsc --noEmit
```

Start the backend first: `pnpm create-from-template api-server ../my-api && cd ../my-api && pnpm dev`.
For physical devices set `EXPO_PUBLIC_API_URL` to your machine's LAN IP, not localhost.
