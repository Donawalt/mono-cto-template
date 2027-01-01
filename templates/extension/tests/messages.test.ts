import { describe, expect, it } from 'vitest';
import { parseMessage, ResponseSchema } from '../src/lib/messages';

describe('parseMessage', () => {
  it('accepts known message types', () => {
    expect(parseMessage({ type: 'PING' })).toEqual({ type: 'PING' });
    expect(parseMessage({ type: 'GET_COUNT' })).toEqual({ type: 'GET_COUNT' });
    expect(parseMessage({ type: 'INCREMENT' })).toEqual({ type: 'INCREMENT' });
  });

  it('rejects unknown or malformed messages', () => {
    expect(parseMessage({ type: 'NOPE' })).toBeNull();
    expect(parseMessage(null)).toBeNull();
    expect(parseMessage('PING')).toBeNull();
    expect(parseMessage({})).toBeNull();
  });
});

describe('ResponseSchema', () => {
  it('validates ok responses with a count', () => {
    expect(ResponseSchema.parse({ ok: true, count: 3 })).toEqual({ ok: true, count: 3 });
  });

  it('validates error responses', () => {
    expect(ResponseSchema.parse({ ok: false, error: 'Unknown message' })).toEqual({
      ok: false,
      error: 'Unknown message',
    });
  });
});
