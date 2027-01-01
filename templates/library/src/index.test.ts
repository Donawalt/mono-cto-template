import { describe, expect, it } from 'vitest';
import { chunk, slugify } from './index';

describe('slugify', () => {
  it('slugifies text', () => {
    expect(slugify('  Hello World! ')).toBe('hello-world');
  });
});

describe('chunk', () => {
  it('splits into fixed-size chunks', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('rejects non-positive sizes', () => {
    expect(() => chunk([1], 0)).toThrow(RangeError);
  });
});
