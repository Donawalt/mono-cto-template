# QUICK_START — extension

```bash
pnpm create-from-template extension ../my-extension
cd ../my-extension
pnpm install
pnpm build
```

Load unpacked in `chrome://extensions` (Developer mode) → select `dist/`.
Verify with `pnpm test` and `pnpm preview` (serves `dist/`).
