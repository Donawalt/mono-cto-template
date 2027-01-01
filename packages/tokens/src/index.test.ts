import { describe, it, expect } from 'vitest';
import { breakpoints } from './index';

describe('breakpoints', () => {
  it('is sorted smallest to largest so every screen key is reachable', () => {
    const sizes = Object.values(breakpoints).map((bp) => parseInt(bp, 10));

    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(breakpoints.mlg).toBe('1440px');
  });
});
