# sanity-cms template

Sanity Studio v4 with pre-built blog/portfolio schemas. Studio upgrades track
the `sanity` package automatically (no separate studio version to bump).

## Run

```bash
pnpm create-from-template sanity-cms ../my-studio   # from the monorepo root
cd ../my-studio
cp .env.example .env    # set SANITY_STUDIO_PROJECT_ID
pnpm install
pnpm dev                # http://localhost:3333
```

```bash
pnpm build    # sanity build → dist/
pnpm test     # vitest (desk structure + schemas)
pnpm deploy   # deploy the studio to *.sanity.studio
```

## Structure

- `sanity.config.ts` — studio config (structureTool + visionTool, schemaTypes)
- `schemaTypes/` — post, author, category, project, settings, blockContent
- `structure/` — desk structure; `settings` is a singleton (see `singletons.ts`)
- `studio/` — custom studio entry (`studio/src/index.tsx` via `renderStudio`,
  referenced from `studio/index.html`)
- `utils/sanityClient.ts` — frontend read client (`useCdn: false`,
  `perspective: 'published'`); used by the astro template for content

See SANITY_SETUP.md for project/dataset setup and SECURITY.md for token hygiene.

## Zod-first content types (schema bridge)

Content schemas tagged as "content" in `packages/types/src/sanity/content.ts` can be
generated into Sanity `schemaTypes` with `pnpm sanity:generate` from the monorepo root.
Default output is `templates/sanity-cms/schemaTypes/generated/` (gitignored); to target a
scaffolded studio app instead:

```bash
pnpm app:new sanity-cms studio
pnpm sanity:generate -- --output apps/studio/schemaTypes/generated
```

See [SCHEMA_BRIDGE.md](../../SCHEMA_BRIDGE.md) for the full design.
