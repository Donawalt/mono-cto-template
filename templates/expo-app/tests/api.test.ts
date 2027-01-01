import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiBaseUrl, healthCheck, login } from '../src/lib/api';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('apiBaseUrl', () => {
  it('defaults to localhost:3000', () => {
    vi.stubEnv('EXPO_PUBLIC_API_URL', '');
    expect(apiBaseUrl()).toBe('http://localhost:3000');
  });

  it('uses EXPO_PUBLIC_API_URL when set', () => {
    vi.stubEnv('EXPO_PUBLIC_API_URL', 'https://api.example.com');
    expect(apiBaseUrl()).toBe('https://api.example.com');
  });
});

describe('healthCheck', () => {
  it('returns the parsed data on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ success: true, data: { status: 'ok' } }), { status: 200 }))
    );
    await expect(healthCheck()).resolves.toEqual({ status: 'ok' });
  });

  it('throws ApiError with the server message on failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ success: false, error: { code: 'DOWN', message: 'maintenance' } }), { status: 503 })
      )
    );
    await expect(healthCheck()).rejects.toMatchObject({ status: 503, message: 'maintenance' });
    await expect(healthCheck()).rejects.toBeInstanceOf(ApiError);
  });
});

describe('login', () => {
  it('posts the zod-validated payload', async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ success: true, data: { token: 't', user: { id: '1' } } }), { status: 200 })
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await login({ email: 'a@b.com', password: 'password-123' });
    expect(result).toEqual({ token: 't', user: { id: '1' } });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://localhost:3000/api/auth/login');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ email: 'a@b.com', password: 'password-123' });
  });

  it('rejects invalid input before hitting the network', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(login({ email: 'nope', password: 'x' })).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
