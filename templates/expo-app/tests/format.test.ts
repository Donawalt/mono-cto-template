import { describe, expect, it } from 'vitest';
import { formatPrice, truncate } from '../src/lib/format';

describe('formatPrice', () => {
  it('formats cents as currency', () => {
    expect(formatPrice(1999)).toBe('$19.99');
  });

  it('rejects invalid input', () => {
    expect(() => formatPrice(-1)).toThrow(RangeError);
    expect(() => formatPrice(1.5)).toThrow(RangeError);
  });
});

describe('truncate', () => {
  it('keeps short text intact', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates long text with an ellipsis', () => {
    expect(truncate('hello world', 8)).toBe('hello w…');
  });
});
