import { describe, it, expect } from 'vitest';
import { randomUUID } from './crypto';

describe('randomUUID', () => {
  it('returns a valid v4 UUID', () => {
    expect(randomUUID()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
  });

  it('returns unique values', () => {
    const values = new Set(Array.from({ length: 1000 }, () => randomUUID()));
    expect(values.size).toBe(1000);
  });
});
