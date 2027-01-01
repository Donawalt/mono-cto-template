# Security — cli Template

Template-specific notes. The monorepo-wide baseline lives in the
[root SECURITY.md](../../SECURITY.md).

## Secrets

- Never hard-code API keys or tokens in CLI source. Read them from environment
  variables (`process.env.MYAPP_TOKEN`) or a config file that is gitignored.
- Add any credential file patterns to `.gitignore`; ship only `.env.example`.

## Input handling

- Validate and sanitize all arguments and file paths. Resolve paths against an
  explicit base directory and reject `..` traversal when writing files.
- Treat data read from disk as untrusted: validate with zod before use.

## Dependencies

- Keep the dependency footprint small; `pnpm deps:audit` runs in CI and fails on
  high/critical vulnerabilities.

## Pre-deployment checklist

- [ ] No secrets in source or git history
- [ ] File writes are path-traversal safe
- [ ] Inputs validated (zod) before use
- [ ] `pnpm test` and `pnpm build` green

## Related

- [Root SECURITY.md](../../SECURITY.md)
- [README.md](./README.md)
