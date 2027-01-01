# Integration Checklist - sanity-cms Template

One supported flow: scaffold standalone with `pnpm create-from-template sanity-cms ../my-studio`, or scaffold it into `apps/` with `pnpm app:new <template> [name]` to use it inside this monorepo.

## Option A: Standalone Studio

### 1. Initialize

```bash
pnpm create-from-template sanity-cms ../my-studio   # from the monorepo root
cd ../my-studio
pnpm install
```

The scaffolder vendors `@myapp/*` workspace deps into `vendor/` automatically — no manual cleanup needed.

### 2. Configure Sanity

```bash
# Option 1: Initialize new project
npx sanity init

# Option 2: Use existing project
# Edit sanity.config.ts with your project ID
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit with your project ID
```

### 4. Start Development

```bash
pnpm dev
```

---

## Option B: Monorepo Integration

### 1. Scaffold into apps/

```bash
pnpm app:new sanity-cms studio   # -> apps/studio, already a workspace member (apps/* is in pnpm-workspace.yaml)
pnpm install
```

No manual pnpm-workspace.yaml edit needed — `apps/*` is already a workspace glob. `workspace:*` deps resolve against `packages/` with no vendoring.

### 2. Install and Start

```bash
pnpm install
pnpm turbo run dev --filter=studio
```

---

## Integration Checklist

### Prerequisites

- [ ] Sanity CLI installed (`npm install -g sanity`)
- [ ] Sanity account created (free at sanity.io)
- [ ] Node.js 18+

### Standalone Setup

- [ ] Copy template files
- [ ] Install dependencies
- [ ] Initialize or connect to project
- [ ] Configure project ID
- [ ] Test with `pnpm dev`

### Schema Configuration

- [ ] Review existing schemas
- [ ] Customize schemas as needed
- [ ] Add custom fields
- [ ] Configure validation rules
- [ ] Test content creation

### Frontend Integration

- [ ] Install @sanity/client in frontend
- [ ] Configure Sanity client
- [ ] Create GROQ queries
- [ ] Build type-safe components
- [ ] Configure webhooks (optional)

### Security Configuration

- [ ] Configure CORS origins
- [ ] Create API tokens
- [ ] Set up role-based access
- [ ] Review field permissions

---

## Common Integration Tasks

### Connecting to vite-react

```bash
# In the vite-react template (templates/vite-react)
pnpm add @sanity/client @sanity/image-url
```

```typescript
// src/lib/sanity.ts
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const sanityClient = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
})

const builder = imageUrlBuilder(sanityClient)
export const urlFor = (source: any) => builder.image(source)
```

### Connecting to astro

```bash
# In packages/astro
pnpm add @sanity/client @sanity/image-url
```

```typescript
// src/lib/sanity.ts
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

export const sanityClient = createClient({
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
})

const builder = imageUrlBuilder(sanityClient)
export const urlFor = (source: any) => builder.image(source)
```

### Using @myapp/types/sanity

```typescript
// In any package
import type { SanityPost, SanityProject } from '@myapp/types/sanity'
import { sanityPostSchema } from '@myapp/types/sanity'

// Validate Sanity data
const post = sanityPostSchema.parse(sanityData)
```

---

## Deployment

### Deploy Studio

```bash
# Deploy to Sanity
pnpm deploy
```

### Deploy Frontend

- **vite-react**: Deploy to Vercel/Netlify
- **astro**: Deploy to Vercel/Netlify/Cloudflare

### Configure Webhooks

In Sanity dashboard:

1. Project > API > Webhooks
2. Create webhook for frontend rebuilds

---

## Security Checklist

- [ ] CORS origins configured
- [ ] API tokens created
- [ ] Role-based access set
- [ ] Sensitive fields hidden
- [ ] Webhook signature verified

---

## Next Steps

After integration, review:

1. **QUICK_START.md** - Quick start guide
2. **SANITY_SETUP.md** - Detailed setup
3. **INTEGRATION.md** - Frontend integration
4. **SECURITY.md** - Security guidelines

---

**See Also:**
- [QUICK_START.md](./QUICK_START.md) - Quick start guide
- [SANITY_SETUP.md](./SANITY_SETUP.md) - Detailed configuration
- [INTEGRATION.md](./INTEGRATION.md) - Frontend integration
- [SECURITY.md](./SECURITY.md) - Security guidelines
- [Root README.md](../../README.md) - Monorepo overview
