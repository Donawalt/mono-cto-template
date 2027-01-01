# Security — extension Template

Template-specific hardening. The monorepo-wide baseline lives in the
[root SECURITY.md](../../SECURITY.md).

## Permissions

- Request the minimum `permissions`/`host_permissions`. `<all_urls>` in content scripts
  exposes the script to every site — scope `matches` to the hosts you actually need.
- MV3 service workers have no DOM access; keep secrets out of `public/` (anything there is
  world-readable in the packed extension).

## Messages

- Validate every `chrome.runtime` message with the zod protocol in
  `src/lib/messages.ts` — never trust message shape or payload.
- In content scripts, treat `event.origin`/`sender` as untrusted; the background worker
  must re-validate anything it acts on.

## Content scripts & XSS

- Never inject unsanitized page data into the DOM; sanitize HTML with DOMPurify
  (`@myapp/utils`) before insertion.
- Prefer `chrome.storage` over `localStorage` for anything sensitive.

## Pre-release checklist

- [ ] Minimal permissions in `manifest.json`
- [ ] All runtime messages validated with zod
- [ ] No secrets or tokens in `public/` or bundled code
- [ ] `pnpm deps:audit` clean (CI fails on high/critical)
- [ ] `pnpm build` + `pnpm test` green

## Related

- [Root SECURITY.md](../../SECURITY.md)
- [README.md](./README.md)
