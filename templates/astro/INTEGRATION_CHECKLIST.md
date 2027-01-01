# Integration Checklist - astro Template

One supported flow: scaffold standalone with `pnpm create-from-template`, or scaffold it into `apps/` with `pnpm app:new <template> [name]` to use it inside this monorepo.

## Option A: Standalone Project

### 1. Initialize

```bash
pnpm create-from-template astro ../my-site   # from the monorepo root
cd ../my-site
```

The scaffolder vendors `@myapp/*` workspace deps into `vendor/` automatically — no manual cleanup needed.

### 2. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment

Create `.env` file and configure API URLs.

### 4. Start Development

```bash
pnpm dev
```

---

## Option B: Monorepo Integration

### 1. Scaffold into apps/

```bash
pnpm app:new astro my-site   # -> apps/my-site, already a workspace member (apps/* is in pnpm-workspace.yaml)
pnpm install
```

No manual pnpm-workspace.yaml edit needed — `apps/*` is already a workspace glob. `workspace:*` deps resolve against `packages/` with no vendoring.

### 2. Update package.json

The template includes workspace dependencies. No changes needed:

```json
{
  "dependencies": {
    "@myapp/types": "workspace:*"
  }
}
```

### 3. Install and Build

```bash
pnpm install
pnpm build
```

---

## Integration Checklist

### Pre-Integration

- [ ] Review template structure
- [ ] Identify required @myapp packages
- [ ] Plan content integration (CMS or API)

### Standalone Setup

- [ ] Copy template files
- [ ] Install dependencies
- [ ] Configure environment variables
- [ ] Test with `pnpm dev`

### Monorepo Setup

- [ ] Copy to packages/ directory
- [ ] Update pnpm-workspace.yaml
- [ ] Run `pnpm install`
- [ ] Build dependent packages first
- [ ] Test with `pnpm dev`

### Content Integration

- [ ] Choose content source (CMS/API)
- [ ] Configure fetch calls in frontmatter
- [ ] Create data fetching utilities
- [ ] Handle loading states

---

## Common Integration Tasks

### Fetching from API Server

```astro
---
// src/pages/index.astro
import { fetchUsers } from '../lib/api'

const users = await fetchUsers()
---

<html>
  <body>
    <h1>Users</h1>
    <ul>
      {users.map(user => (
        <li>{user.name}</li>
      ))}
    </ul>
  </body>
</html>
```

### Using @myapp/types

```astro
---
import type { Users } from '@myapp/types'

const users: Users[] = await fetchUsers()
---
```

### Adding React Components

```astro
---
import Counter from '../components/Counter'
---

<html>
  <body>
    <Counter client:load />
  </body>
</html>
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
