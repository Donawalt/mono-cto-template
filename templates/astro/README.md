# astro template

Astro 5 static site with React islands, Tailwind CSS, and `astro:env` typed
environment variables. Content comes from a local content collection plus
optional Sanity posts validated with `@myapp/types/sanity` zod schemas —
fully readable without JavaScript.

## Run

```bash
pnpm create-from-template astro ../my-site   # from the monorepo root
cd ../my-site
cp .env.example .env    # optional: SANITY_PROJECT_ID etc.
pnpm install
pnpm dev                # http://localhost:4321
```

```bash
pnpm test     # vitest (sanity schema validation)
pnpm build    # astro build → dist/
pnpm preview  # serve dist/
```

## Structure

- `src/pages/index.astro` — home page listing local + Sanity posts
- `src/content/` — `posts` content collection
- `src/lib/sanity.ts` — sanityClient (`useCdn:false`, `perspective:'published'`) + typed fetch
- `astro.config.mjs` — react + tailwind integrations, `env.schema`
