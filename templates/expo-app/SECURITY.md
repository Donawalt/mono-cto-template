# Security — expo-app Template

Template-specific notes. The monorepo-wide baseline lives in the
[root SECURITY.md](../../SECURITY.md).

## API traffic

- Only `EXPO_PUBLIC_*` env vars reach the client bundle — never put secrets in them;
  anything prefixed `EXPO_PUBLIC_` is readable by anyone who has the bundle.
- Use HTTPS for `EXPO_PUBLIC_API_URL` in anything beyond local development.
- Auth tokens from login belong in secure storage (e.g. `expo-secure-store`), never in
  AsyncStorage or plain env vars.

## Input validation

- Validate every API payload with the shared zod schemas in `@myapp/types` before use —
  on both client (`src/lib/api.ts`) and server.

## Dependencies

- `pnpm deps:audit` runs in CI and fails on high/critical vulnerabilities; keep the Expo
  SDK current (minor bumps via `pnpm deps:update`, majors manually with `npx expo install --check`).

## Pre-release checklist

- [ ] No secrets in `EXPO_PUBLIC_*` vars or the bundle
- [ ] API base URL is HTTPS outside local dev
- [ ] Tokens stored in secure storage
- [ ] All payloads validated with zod
- [ ] `pnpm test` and `pnpm build` green

## Related

- [Root SECURITY.md](../../SECURITY.md)
- [README.md](./README.md)
