import { describe, expect, it } from 'vitest';
import { issueSessionToken, readSessionToken } from '../src/lib/auth';

const SECRET = 'test-secret-that-is-long-enough-32chars!';

describe('session tokens', () => {
  it('round-trips a signed token', async () => {
    const token = await issueSessionToken('user-1', 'a@b.com', SECRET);
    const payload = await readSessionToken(token, SECRET);
    expect(payload).not.toBeNull();
    expect(payload?.userId).toBe('user-1');
    expect(payload?.email).toBe('a@b.com');
  });

  it('rejects a token signed with a different secret', async () => {
    const token = await issueSessionToken('user-1', 'a@b.com', SECRET);
    const payload = await readSessionToken(token, 'another-secret-that-is-long-enough-32!');
    expect(payload).toBeNull();
  });

  it('rejects garbage input', async () => {
    expect(await readSessionToken('not-a-jwt', SECRET)).toBeNull();
  });
});
