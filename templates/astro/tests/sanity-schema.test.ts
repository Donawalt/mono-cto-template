import { describe, expect, it } from 'vitest';
import { sanityPostSchema } from '@myapp/types/sanity';

const validPost = {
  _id: 'abc123',
  _type: 'post',
  _createdAt: '2024-01-15T09:30:00.000Z',
  _updatedAt: '2024-01-15T09:30:00.000Z',
  title: 'Hello',
  slug: { _type: 'slug', current: 'hello' },
  publishedAt: '2024-01-15T10:00:00.000Z',
  excerpt: 'A first post',
};

describe('sanityPostSchema', () => {
  it('parses a valid post', () => {
    const parsed = sanityPostSchema.parse(validPost);
    expect(parsed.slug.current).toBe('hello');
  });

  it('rejects an invalid slug', () => {
    const bad = { ...validPost, slug: { _type: 'slug', current: 'Not A Slug!' } };
    expect(sanityPostSchema.safeParse(bad).success).toBe(false);
  });

  it('rejects non-datetime timestamps', () => {
    const bad = { ...validPost, _createdAt: 'yesterday' };
    expect(sanityPostSchema.safeParse(bad).success).toBe(false);
  });
});
