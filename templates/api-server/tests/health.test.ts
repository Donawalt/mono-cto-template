import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('health', () => {
  it('GET /api/health returns 200 ok', async () => {
    const app = createApp();
    const res = await app.request('/api/health');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; uptime: number; timestamp: string };
    expect(body.status).toBe('ok');
    expect(typeof body.uptime).toBe('number');
    expect(typeof body.timestamp).toBe('string');
  });

  it('unknown route returns a formatted 404', async () => {
    const app = createApp();
    const res = await app.request('/api/nope');
    expect(res.status).toBe(404);
    const body = (await res.json()) as { success: boolean; error: { code: string } };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('NOT_FOUND');
  });

  it('OpenAPI spec is served at /api/spec', async () => {
    const app = createApp();
    const res = await app.request('/api/spec');
    expect(res.status).toBe(200);
    const spec = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
    expect(spec.openapi).toBe('3.1.0');
    expect(spec.paths['/api/health']).toBeDefined();
    expect(spec.paths['/api/auth/login']).toBeDefined();
    expect(spec.paths['/api/users']).toBeDefined();
  });
});
