import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

beforeAll(() => {
  process.env.AUTH_SECRET = 'test-secret-that-is-long-enough-32chars!';
});
import { createMemoryProductStore, type StoredProduct } from '../src/store/commerce.js';
import type { StripeLike } from '../src/routes/checkout.js';

const fakeStripe = (sessionId = 'cs_test_123'): StripeLike =>
  ({
    checkout: {
      sessions: {
        create: () => Promise.resolve({ id: sessionId, url: 'https://checkout.stripe.com/pay/cs_test_123' }),
      },
    },
    webhooks: {
      constructEvent: (raw: string) => {
        if (raw === 'invalid') throw new Error('bad signature');
        return {
          type: 'checkout.session.completed',
          data: {
            object: {
              id: sessionId,
              currency: 'usd',
              metadata: { userId: 'user-1', items: JSON.stringify([{ productId: 'p1', quantity: 2 }]) },
            },
          },
        };
      },
    },
  }) as unknown as StripeLike;

async function registerAndLogin(app: ReturnType<typeof createApp>) {
  const res = await app.request('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'buyer@example.com', name: 'Buyer', password: 'password123' }),
  });
  const body = (await res.json()) as { data: { token: string } };
  return body.data.token;
}

function seedProducts(): ReturnType<typeof createMemoryProductStore> {
  return createMemoryProductStore([
    { name: 'Poster', description: 'A2 print', priceCents: 2500, currency: 'usd', stock: 10 },
  ]);
}

describe('products', () => {
  it('lists products publicly and creates one with auth', async () => {
    const products = seedProducts();
    const app = createApp({ products });
    const list = await app.request('/api/products');
    expect(list.status).toBe(200);
    const listBody = (await list.json()) as { data: StoredProduct[] };
    expect(listBody.data).toHaveLength(1);

    const token = await registerAndLogin(app);
    const created = await app.request('/api/products', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: 'Mug', priceCents: 1500, stock: 5 }),
    });
    expect(created.status).toBe(201);

    const unauth = await app.request('/api/products', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Nope', priceCents: 1 }),
    });
    expect(unauth.status).toBe(401);
  });
});

describe('cart', () => {
  it('adds, lists, and removes items for the authenticated user', async () => {
    const products = seedProducts();
    const app = createApp({ products });
    const token = await registerAndLogin(app);
    const auth = { 'content-type': 'application/json', authorization: `Bearer ${token}` };
    const [product] = (await (await app.request('/api/products')).json() as { data: StoredProduct[] }).data;

    const added = await app.request('/api/cart/items', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ productId: product.id, quantity: 2 }),
    });
    expect(added.status).toBe(200);
    const cart = (await added.json()) as { data: { totalCents: number; items: unknown[] } };
    expect(cart.data.totalCents).toBe(5000);
    expect(cart.data.items).toHaveLength(1);

    const removed = await app.request(`/api/cart/items/${product.id}`, { method: 'DELETE', headers: auth });
    const after = (await removed.json()) as { data: { items: unknown[] } };
    expect(after.data.items).toHaveLength(0);
  });
});

describe('checkout', () => {
  it('creates a Stripe checkout session and records a pending order', async () => {
    const products = seedProducts();
    const app = createApp({ products, stripe: fakeStripe(), stripeWebhookSecret: 'whsec_test' });
    const token = await registerAndLogin(app);
    const auth = { 'content-type': 'application/json', authorization: `Bearer ${token}` };
    const [product] = (await (await app.request('/api/products')).json() as { data: StoredProduct[] }).data;

    const res = await app.request('/api/checkout', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ items: [{ productId: product.id, quantity: 1 }] }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { data: { sessionId: string; url: string } };
    expect(body.data.sessionId).toBe('cs_test_123');
    expect(body.data.url).toContain('checkout.stripe.com');

    const orders = await app.request('/api/orders', { headers: auth });
    const ordersBody = (await orders.json()) as { data: { status: string }[] };
    expect(ordersBody.data).toHaveLength(1);
    expect(ordersBody.data[0].status).toBe('pending');
  });

  it('returns 503 when Stripe is not configured', async () => {
    const app = createApp({ products: seedProducts() });
    const token = await registerAndLogin(app);
    const [product] = (await (await app.request('/api/products')).json() as { data: StoredProduct[] }).data;
    const res = await app.request('/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ items: [{ productId: product.id, quantity: 1 }] }),
    });
    expect(res.status).toBe(503);
  });

  it('accepts a valid webhook and rejects an invalid signature', async () => {
    const products = seedProducts();
    const app = createApp({ products, stripe: fakeStripe(), stripeWebhookSecret: 'whsec_test' });

    const ok = await app.request('/api/webhooks/stripe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': 'sig' },
      body: 'valid-payload',
    });
    expect(ok.status).toBe(200);

    const bad = await app.request('/api/webhooks/stripe', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'stripe-signature': 'sig' },
      body: 'invalid',
    });
    expect(bad.status).toBe(400);
  });
});
