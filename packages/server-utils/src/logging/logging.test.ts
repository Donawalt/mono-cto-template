import { describe, it, expect, vi, afterEach } from 'vitest';
import { createLogger, redactSensitiveData } from './index';

describe('redactSensitiveData', () => {
  it('redacts sensitive keys case-insensitively and recursively', () => {
    const input = {
      user: 'u1',
      password: 'hunter2',
      nested: { TOKEN: 'abc', list: [{ apiKey: 'k', ok: 1 }] },
      Authorization: 'Bearer x',
      cookie: 'sid=1',
      sessionId: 's1',
      secret: 's',
      passwd: 'p',
      api_key: 'k',
    };

    const redacted = redactSensitiveData(input);

    expect(redacted.user).toBe('u1');
    expect(redacted.password).toBe('[REDACTED]');
    expect(redacted.Authorization).toBe('[REDACTED]');
    expect(redacted.cookie).toBe('[REDACTED]');
    expect(redacted.sessionId).toBe('[REDACTED]');
    expect(redacted.secret).toBe('[REDACTED]');
    expect(redacted.passwd).toBe('[REDACTED]');
    expect(redacted.api_key).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).TOKEN).toBe('[REDACTED]');
    const list = (redacted.nested as { list: Record<string, unknown>[] }).list;
    expect(list[0].apiKey).toBe('[REDACTED]');
    expect(list[0].ok).toBe(1);
  });

  it('leaves arrays and primitives intact', () => {
    expect(redactSensitiveData([1, 'two', null])).toEqual([1, 'two', null]);
    expect(redactSensitiveData('plain')).toBe('plain');
    expect(redactSensitiveData(null)).toBeNull();
  });
});

describe('createLogger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redacts sensitive context values before writing to the console', () => {
    const spy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const logger = createLogger('test');

    logger.info('login attempt', { email: 'a@b.com', password: 'hunter2', token: 'abc' });

    const output = spy.mock.calls[0][0] as string;
    expect(output).toContain('a@b.com');
    expect(output).toContain('[REDACTED]');
    expect(output).not.toContain('hunter2');
    expect(output).not.toContain('abc');
  });
});
