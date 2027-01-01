import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  createAuthToken,
  verifyToken,
  createSession,
  hashToken,
  isSessionExpired,
} from './index';

const SECRET = 'test-secret-key-that-is-long-enough-32chars!';
const WRONG_SECRET = 'another-secret-key-that-is-also-32chars!';

describe('createAuthToken / verifyToken', () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = SECRET;
  });

  afterEach(() => {
    delete process.env.AUTH_SECRET;
  });

  it('accepts a valid token and returns the payload', async () => {
    const token = await createAuthToken({ userId: 'u1', email: 'a@b.com' });
    const payload = await verifyToken(token);

    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe('u1');
    expect(payload?.email).toBe('a@b.com');
    expect(payload?.exp).toBeGreaterThan(payload?.iat ?? 0);
  });

  it('accepts an injected secret parameter', async () => {
    const token = await createAuthToken({ userId: 'u1', email: 'a@b.com' }, 3600, SECRET);
    const payload = await verifyToken(token, SECRET);

    expect(payload?.userId).toBe('u1');
  });

  it('rejects a forged payload with a random signature', async () => {
    const forgedPayload = Buffer.from(
      JSON.stringify({ userId: 'admin', email: 'admin@evil.com', exp: 9999999999 })
    ).toString('base64url');
    const forged = `${forgedPayload}.${'a'.repeat(43)}`;

    expect(await verifyToken(forged)).toBeNull();
  });

  it('rejects an expired token', async () => {
    const token = await createAuthToken({ userId: 'u1', email: 'a@b.com' }, -10);

    expect(await verifyToken(token)).toBeNull();
  });

  it('rejects a token signed with the wrong secret', async () => {
    const token = await createAuthToken({ userId: 'u1', email: 'a@b.com' }, 3600, SECRET);

    expect(await verifyToken(token, WRONG_SECRET)).toBeNull();
  });

  it('rejects a tampered signature', async () => {
    const token = await createAuthToken({ userId: 'u1', email: 'a@b.com' });
    const parts = token.split('.');
    const signature = parts[2];
    const tamperedSig = (signature[0] === 'A' ? 'B' : 'A') + signature.slice(1);
    const tampered = `${parts[0]}.${parts[1]}.${tamperedSig}`;

    expect(await verifyToken(tampered)).toBeNull();
  });

  it('rejects a tampered payload', async () => {
    const token = await createAuthToken({ userId: 'u1', email: 'a@b.com' });
    const parts = token.split('.');
    const forgedPayload = Buffer.from(
      JSON.stringify({ userId: 'admin', email: 'admin@evil.com' })
    ).toString('base64url');
    const tampered = `${forgedPayload}.${parts[1]}.${parts[2]}`;

    expect(await verifyToken(tampered)).toBeNull();
  });

  it('throws when the secret is missing or too short', async () => {
    delete process.env.AUTH_SECRET;
    await expect(createAuthToken({ userId: 'u1', email: 'a@b.com' })).rejects.toThrow(
      'AUTH_SECRET'
    );
    await expect(
      createAuthToken({ userId: 'u1', email: 'a@b.com' }, 3600, 'short')
    ).rejects.toThrow('AUTH_SECRET');
  });
});

describe('sessions', () => {
  it('creates opaque random tokens', () => {
    const a = createSession('u1');
    const b = createSession('u1');

    expect(a.token).toMatch(/^[0-9a-f]{64}$/);
    expect(a.token).not.toBe(b.token);
    expect(a.id).not.toBe(b.id);
  });

  it('hashToken produces a stable SHA-256 hex digest', () => {
    const session = createSession('u1');
    const hash = hashToken(session.token);

    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(session.token)).toBe(hash);
    expect(hash).not.toBe(session.token);
  });

  it('detects expired sessions', () => {
    const session = createSession('u1', -1);
    expect(isSessionExpired(session)).toBe(true);
    expect(isSessionExpired(createSession('u1', 3600))).toBe(false);
  });
});
