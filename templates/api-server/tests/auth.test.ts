import { beforeAll, describe, expect, it } from 'vitest';
import { verifyToken } from '@myapp/server-utils';
import { createApp } from '../src/app.js';

beforeAll(() => {
  process.env.AUTH_SECRET = 'test-secret-that-is-long-enough-32chars!';
});

const credentials = { email: 'ada@example.com', name: 'Ada', password: 'correct horse battery staple' };

describe('auth', () => {
  it('registers a user and returns a verifiable JWT', async () => {
    const app = createApp();
    const res = await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as { success: boolean; data: { token: string; user: { email: string; createdAt: string } }; error: { code: string } };
    expect(body.success).toBe(true);
    expect(body.data.user.email).toBe(credentials.email);
    expect(typeof body.data.user.createdAt).toBe('string');
    const payload = await verifyToken(body.data.token);
    expect(payload?.email).toBe(credentials.email);
  });

  it('rejects duplicate registration with 409', async () => {
    const app = createApp();
    await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const res = await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    expect(res.status).toBe(409);
  });

  it('rejects invalid registration payload with 400', async () => {
    const app = createApp();
    const res = await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', name: '', password: 'short' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { success: boolean; data: { token: string; user: { email: string; createdAt: string } }; error: { code: string } };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('logs in with correct credentials', async () => {
    const app = createApp();
    await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: credentials.email, password: credentials.password }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success: boolean; data: { token: string; user: { email: string; createdAt: string } }; error: { code: string } };
    expect(body.data.token).toBeTruthy();
  });

  it('rejects wrong password with 401', async () => {
    const app = createApp();
    await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: credentials.email, password: 'wrong password' }),
    });
    expect(res.status).toBe(401);
    const body = (await res.json()) as { success: boolean; data: { token: string; user: { email: string; createdAt: string } }; error: { code: string } };
    expect(body.error.code).toBe('INVALID_CREDENTIALS');
  });
});
