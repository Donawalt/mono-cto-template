# @myapp/tokens

Design tokens (colors, spacing, typography, radii, shadows, breakpoints, z-index, transitions)
and the Tailwind config source (`src/tailwind.ts`).

## Rules

- All styling decisions flow from this package; components in `@myapp/ui` and apps consume
  tokens via Tailwind classes, never hardcoded values.
- `breakpoints` must stay sorted smallest → largest (`sm … 2xl`); Tailwind `min-width` screens
  override by order, so a misplaced entry silently breaks responsive variants.
