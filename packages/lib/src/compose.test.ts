import { describe, it, expect } from 'vitest';
import { resolveRef, type RefResolver } from './compose';

describe('resolveRef', () => {
  const repo: RefResolver = {
    findById: (async (_table: string, id: string) => ({ id, name: `product-${id}` })) as RefResolver['findById'],
  };

  it('resolves a stored id against the repository', async () => {
    const doc = { _id: 'doc-1', productId: 'abc-123' };
    const { doc: d, ref } = await resolveRef(doc, 'productId', 'products', repo);
    expect(d).toBe(doc);
    expect(ref).toEqual({ id: 'abc-123', name: 'product-abc-123' });
  });

  it('returns undefined ref when the field holds no id', async () => {
    const { ref } = await resolveRef({ _id: 'doc-2', productId: '' }, 'productId', 'products', repo);
    expect(ref).toBeUndefined();
  });
});
