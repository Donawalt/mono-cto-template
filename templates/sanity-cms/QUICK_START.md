# QUICK_START — sanity-cms

```bash
pnpm create-from-template sanity-cms ../my-studio
cd ../my-studio
cp .env.example .env    # SANITY_STUDIO_PROJECT_ID=... from sanity.io/manage
pnpm install
pnpm dev                 # studio at http://localhost:3333
```

Schemas for post/author/category/project/settings ship pre-built; `settings`
is a singleton in the desk structure. Tests: `pnpm test`. Deploy studio: `pnpm exec sanity deploy`.
See README.md and SANITY_SETUP.md.
