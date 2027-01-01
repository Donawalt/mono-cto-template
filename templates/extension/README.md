# extension template

Chrome/Edge **Manifest V3** browser extension built with Vite + React.

## Structure

- `public/manifest.json` — MV3 manifest (popup, options, background service worker, content script)
- `popup.html` / `options.html` — extension pages, mounted from `src/popup`, `src/options`
- `src/background.ts` — background service worker, answers runtime messages
- `src/content.ts` — content script injected on all URLs
- `src/lib/messages.ts` — zod-validated message protocol shared by all contexts
- `src/lib/storage.ts` — `chrome.storage.local` wrapper with an in-memory fallback (used by tests)

The Vite build uses fixed asset names (`assets/[name].js`) so `manifest.json` stays valid
without a CRX plugin.

## Run

```bash
pnpm create-from-template extension ../my-extension   # from the monorepo root
cd ../my-extension
pnpm install
pnpm build
```

Load it unpacked: open `chrome://extensions` → enable Developer mode → **Load unpacked** →
select the `dist/` directory. Click the toolbar action to open the popup.

```bash
pnpm dev       # vite build --watch
pnpm test      # vitest: message protocol + storage
pnpm preview   # serve dist/ locally
```
