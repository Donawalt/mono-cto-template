# Integration Checklist — cli Template

One supported flow: scaffold standalone with `pnpm create-from-template cli ../my-cli`, or scaffold it into `apps/` with `pnpm app:new cli [name]` to use it inside this monorepo.

## Option A: Standalone CLI

```bash
pnpm create-from-template cli ../my-cli
cd ../my-cli
pnpm install
pnpm build
node dist/index.js --help
```

## Option B: Monorepo Integration

```bash
pnpm app:new cli my-cli   # -> apps/my-cli, a workspace member
pnpm install
pnpm turbo run build --filter=my-cli
```

## Checklist

- [ ] `bin` name in `package.json` renamed to your tool
- [ ] `pnpm build` green
- [ ] `node dist/index.js --version` runs
- [ ] `pnpm test` green
