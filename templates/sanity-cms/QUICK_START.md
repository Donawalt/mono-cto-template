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

Zod-first content types: from the monorepo root run `pnpm sanity:generate` (writes
`templates/sanity-cms/schemaTypes/generated/`, gitignored) or
`pnpm sanity:generate -- --output apps/<studio>/schemaTypes/generated` for a scaffolded app.
See README.md, SANITY_SETUP.md, and ../../SCHEMA_BRIDGE.md.
