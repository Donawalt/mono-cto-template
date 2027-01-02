# Integration Checklist - vite-react Template

One supported flow: scaffold standalone with `pnpm create-from-template`, or scaffold it into `apps/` with `pnpm app:new <template> [name]` to use it inside this monorepo.

## Option A: Standalone Project

### 1. Initialize

```bash
pnpm create-from-template vite-react ../my-app   # from the monorepo root
cd ../my-app
```

The scaffolder vendors `@myapp/*` workspace deps into `vendor/` automatically — no manual cleanup needed.

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Update environment variables as needed.

### 4. Start Development

```bash
pnpm dev
```

---

## Option B: Monorepo Integration

### 1. Scaffold into apps/

```bash
pnpm app:new vite-react my-app   # -> apps/my-app, already a workspace member (apps/* is in pnpm-workspace.yaml)
pnpm install
```

No manual pnpm-workspace.yaml edit needed — `apps/*` is already a workspace glob. `workspace:*` deps resolve against `packages/` with no vendoring.

### 2. Update package.json

The template includes workspace dependencies by default. No changes needed:

```json
{
  "dependencies": {
    "@myapp/types": "workspace:*",
    "@myapp/db": "workspace:*",
    "@myapp/server-utils": "workspace:*"
  }
}
```

### 3. Install and Build

```bash
# From root
cd /path/to/mono-cto-template
pnpm install
pnpm build
```

### 4. Start Development

```bash
# From root
pnpm dev

# Or just for this package
pnpm dev --filter=@myapp/my-app
```

---

## Integration Checklist

### Pre-Integration

- [ ] Review template structure
- [ ] Identify required @myapp packages
- [ ] Plan API integration points

### Standalone Setup

- [ ] Copy template files
- [ ] Install dependencies
- [ ] Configure environment variables
- [ ] Remove workspace dependencies
- [ ] Test with `pnpm dev`

### Monorepo Setup

- [ ] Copy to packages/ directory
- [ ] Update pnpm-workspace.yaml
- [ ] Run `pnpm install`
- [ ] Build dependent packages first
- [ ] Test with `pnpm dev`

### API Integration

- [ ] Configure API base URL
- [ ] Set up authentication tokens
- [ ] Create API client wrapper
- [ ] Implement error handling

### Design System (Canon DS)

- [ ] From the monorepo root, run `pnpm ds:add` (merges `@canon/*` into `packages/`; set
      `CANON_TEMPLATE_DIR` if the canon-ds-template clone is not a sibling directory)
- [ ] Add `"@canon/ui": "workspace:*"` and `"@canon/tokens": "workspace:*"` to this app's package.json
- [ ] Import styles first in `src/main.tsx`: `import '@canon/tokens/tokens.css'; import '@canon/ui/styles.css';`
      (prebuilt dist CSS — works with this template's Tailwind v3, no upgrade needed)
- [ ] Full contract: [docs/DESIGN_SYSTEM.md](../../docs/DESIGN_SYSTEM.md)

### Security Review

- [ ] Configure CORS
- [ ] Set up rate limiting
- [ ] Enable security headers
- [ ] Review authentication flow

---

## Common Integration Tasks

### Connecting to API Server

```typescript
// src/lib/api.ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function fetchUsers() {
  const response = await fetch(`${API_BASE_URL}/users`)
  if (!response.ok) throw new Error('Failed to fetch users')
  return response.json()
}
```

### Using @myapp/types

```bash
# Ensure types are generated
pnpm types:generate
```

```typescript
// In your components
import type { Users } from '@myapp/types'

interface UserCardProps {
  user: Users
}
```

### Adding Tailwind Components

```bash
# The template includes Tailwind by default
# Add your custom styles in src/index.css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## Next Steps

After integration, review:

1. **SECURITY.md** - Security best practices
2. **README.md** - Full template documentation
3. **@myapp/types** - Available types for your components

---

**See Also:**
- [QUICK_START.md](./QUICK_START.md) - Quick start guide
- [SECURITY.md](./SECURITY.md) - Security guidelines
- [Root README.md](../../README.md) - Monorepo overview
