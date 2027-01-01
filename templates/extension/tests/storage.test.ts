import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
  vi.stubGlobal('chrome', undefined);
});

describe('storage (in-memory fallback without chrome)', () => {
  it('starts at zero', async () => {
    const { getCount } = await import('../src/lib/storage');
    expect(await getCount()).toBe(0);
  });

  it('increments persistently', async () => {
    const { getCount, incrementCount } = await import('../src/lib/storage');
    expect(await incrementCount()).toBe(1);
    expect(await incrementCount()).toBe(2);
    expect(await getCount()).toBe(2);
  });
});
