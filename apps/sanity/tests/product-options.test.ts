import { describe, it, expect, vi } from 'vitest';
import { fetchProductOptions } from '../utils/productOptions';

const mockFetch = (impl: () => Promise<Response>): typeof fetch => impl;

describe('fetchProductOptions', () => {
  it('parses and returns validated options from the api', async () => {
    const fetchImpl = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify([{ id: '11111111-1111-4111-8111-111111111111', label: 'Snowboard' }]), {
          status: 200,
        })
      )
    );
    const options = await fetchProductOptions('http://localhost:3000/', mockFetch(fetchImpl));
    expect(options).toEqual([{ id: '11111111-1111-4111-8111-111111111111', label: 'Snowboard' }]);
    expect(fetchImpl).toHaveBeenCalledWith('http://localhost:3000/api/catalog/options');
  });

  it('throws on http errors and on payloads that fail zod validation', async () => {
    const badStatus = mockFetch(() => Promise.resolve(new Response('nope', { status: 500 })));
    await expect(fetchProductOptions('http://x', badStatus)).rejects.toThrow(/500/);

    const badBody = mockFetch(() =>
      Promise.resolve(new Response(JSON.stringify([{ id: 'not-a-uuid', label: '' }]), { status: 200 }))
    );
    await expect(fetchProductOptions('http://x', badBody)).rejects.toThrow();
  });
});
