import { describe, it, expect } from 'vitest';
import { createApp } from '../src/app';
import { createMemoryProductStore } from '../src/store/commerce';

describe('GET /api/catalog/options', () => {
  it('returns id + label options only', async () => {
    const products = createMemoryProductStore();
    await products.create({ name: 'Snowboard', description: 'd', priceCents: 49900, currency: 'usd', stock: 3 });
    const app = createApp({ products });

    const res = await app.request('/api/catalog/options');
    expect(res.status).toBe(200);
    const body = (await res.json()) as Array<{ id: string; label: string }>;
    expect(Array.isArray(body)).toBe(true);
    expect(body[0].label).toBe('Snowboard');
    expect(typeof body[0].id).toBe('string');
    expect(body[0]).not.toHaveProperty('description');
    expect(body[0]).not.toHaveProperty('priceCents');
  });
});
