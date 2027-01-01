import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

beforeAll(() => {
  process.env.AUTH_SECRET = 'test-secret-that-is-long-enough-32chars!';
});

async function registerAndGetToken(app: ReturnType<typeof createApp>) {
  const res = await app.request('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'grace@example.com', name: 'Grace', password: 'correct horse battery staple' }),
  });
  const body = (await res.json()) as { data: { token: string; user: { id: string; email: string; name: string } } };
  return body.data;
}

describe('users CRUD', () => {
  it('lists, gets, updates and deletes a user', async () => {
    const app = createApp();
    const { token, user } = await registerAndGetToken(app);
    const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };

    const list = await app.request('/api/users?page=1&limit=10');
    expect(list.status).toBe(200);
    const listBody = (await list.json()) as { data: unknown[]; pagination: { total: number } };
    expect(listBody.data).toHaveLength(1);
    expect(listBody.pagination.total).toBe(1);

    const got = await app.request(`/api/users/${user.id}`);
    expect(got.status).toBe(200);
    const gotBody = (await got.json()) as { data: { id: string } };
    expect(gotBody.data.id).toBe(user.id);

    const patched = await app.request(`/api/users/${user.id}`, {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ name: 'Grace Hopper' }),
    });
    expect(patched.status).toBe(200);
    const patchedBody = (await patched.json()) as { data: { name: string } };
    expect(patchedBody.data.name).toBe('Grace Hopper');

    const deleted = await app.request(`/api/users/${user.id}`, { method: 'DELETE', headers: auth });
    expect(deleted.status).toBe(204);

    const after = await app.request(`/api/users/${user.id}`);
    expect(after.status).toBe(404);
  });

  it('rejects mutations without a token', async () => {
    const app = createApp();
    const res = await app.request('/api/users', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'x@example.com', name: 'X', password: 'password123' }),
    });
    expect(res.status).toBe(401);
  });

  it('rejects invalid uuid param with 400', async () => {
    const app = createApp();
    const res = await app.request('/api/users/not-a-uuid');
    expect(res.status).toBe(400);
  });

  it('rejects invalid create payload with 400', async () => {
    const app = createApp();
    const { token } = await registerAndGetToken(app);
    const res = await app.request('/api/users', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'bad', name: '', password: 'short' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });
});
