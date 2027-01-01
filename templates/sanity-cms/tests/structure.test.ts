import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { hiddenDocTypes, media, singletons } from '../structure/singletons';
import { structure } from '../structure';

describe('desk structure', () => {
  it('exposes singletons as top-level items and hides them from the list', () => {
    expect(singletons).toContain('settings');
    expect(hiddenDocTypes).toEqual(singletons);
    expect(media.length).toBeGreaterThan(0);
    expect(typeof structure).toBe('function');
  });

  it('ships the expected schema type files', () => {
    const dir = fileURLToPath(new URL('../schemaTypes', import.meta.url));
    const files = readdirSync(dir).map((f) => f.replace(/\.ts$/, ''));
    for (const expected of ['post', 'author', 'category', 'project', 'settings', 'blockContent']) {
      expect(files).toContain(expected);
    }
  });
});
