# Integration Checklist — expo-app Template

One supported flow: scaffold standalone with `pnpm create-from-template expo-app ../my-mobile`, or scaffold it into `apps/` with `pnpm app:new expo-app [name]` to use it inside this monorepo.

## Option A: Standalone App

```bash
pnpm create-from-template expo-app ../my-mobile
cd ../my-mobile
cp .env.example .env
pnpm install
pnpm start
```

The scaffolder vendors `@myapp/*` workspace deps into `vendor/` automatically.

## Option B: Monorepo Integration

```bash
pnpm app:new expo-app mobile   # -> apps/mobile, a workspace member
pnpm install
pnpm turbo run dev --filter=mobile    # not persistent via turbo; prefer cd apps/mobile && pnpm start
```

## Checklist

- [ ] `EXPO_PUBLIC_API_URL` points at a reachable api-server (LAN IP for devices)
- [ ] `pnpm test` green
- [ ] `pnpm build` (web export) green
- [ ] App boots in Expo Go / web
