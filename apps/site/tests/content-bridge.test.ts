import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { createContentRepository, type SanityLikeClient } from '../src/lib/contentRepository';
import { resolveRef, type RefResolver } from '@myapp/lib';

const teaserSchema = z.object({
  _id: z.string(),
  title: z.string(),
  productId: z.string().uuid(),
});

describe('schema bridge: query-time composition', () => {
  it('parses a GROQ result with zod and resolves its db reference', async () => {
    const fakeSanity: SanityLikeClient = {
      fetch: (() =>
        Promise.resolve({ _id: 't1', title: 'Featured', productId: '11111111-1111-4111-8111-111111111111' })) as SanityLikeClient['fetch'],
    };
    const content = createContentRepository(fakeSanity);
    const teaser = await content.queryOne('*[_type == "productTeaser"][0]', teaserSchema);
    expect(teaser?.title).toBe('Featured');
    if (!teaser) throw new Error('expected a teaser');

    const db: RefResolver = {
      findById: <T>(_table: string, id: string) => Promise.resolve({ id, name: 'Snowboard' } as T),
    };
    const { ref } = await resolveRef(teaser, 'productId', 'products', db);
    expect(ref).toEqual({ id: '11111111-1111-4111-8111-111111111111', name: 'Snowboard' });
  });

  it('rejects malformed GROQ results instead of passing them inward', async () => {
    const fakeSanity: SanityLikeClient = { fetch: (() => Promise.resolve({ _id: 't2', title: 42 })) as SanityLikeClient['fetch'] };
    const content = createContentRepository(fakeSanity);
    await expect(content.queryOne('*[_type == "productTeaser"][0]', teaserSchema)).rejects.toThrow();
  });
});
