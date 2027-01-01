# Integration Checklist — extension Template

One supported flow: scaffold standalone with `pnpm create-from-template extension ../my-extension`, or scaffold it into `apps/` with `pnpm app:new extension [name]` to use it inside this monorepo.

## Option A: Standalone Extension

```bash
pnpm create-from-template extension ../my-extension
cd ../my-extension
pnpm install
pnpm build          # -> dist/ with manifest.json at the root
```

Load `dist/` unpacked in `chrome://extensions`.

## Option B: Monorepo Integration

```bash
pnpm app:new extension my-extension   # -> apps/my-extension, a workspace member
pnpm install
pnpm turbo run build --filter=my-extension
```

## Checklist

- [ ] Extension name/id updated in `public/manifest.json`
- [ ] Permissions minimized (only what you use; `<all_urls>` only if the content script needs it)
- [ ] `pnpm build` green, `dist/manifest.json` present
- [ ] `pnpm test` green
