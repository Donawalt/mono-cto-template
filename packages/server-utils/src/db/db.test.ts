import { describe, it, expect } from 'vitest';
import {
  paginate,
  buildOrderBy,
  buildSelectFields,
  buildWhereClause,
  calculateOffset,
  normalizeSearchTerm,
  buildSearchConditions,
} from './index';
import { isAppError } from '../error';

describe('paginate', () => {
  const items = Array.from({ length: 250 }, (_, i) => i + 1);

  it('clamps page to >= 1 and limit to [1, 100]', () => {
    const result = paginate(items, { page: -5, limit: 500 });

    expect(result.pagination.page).toBe(1);
    expect(result.pagination.limit).toBe(100);
    expect(result.data.length).toBe(100);
    expect(result.pagination.total).toBe(250);
    expect(result.pagination.totalPages).toBe(3);
  });

  it('paginates normally within range', () => {
    const result = paginate(items, { page: 2, limit: 20 });

    expect(result.data[0]).toBe(21);
    expect(result.pagination.totalPages).toBe(13);
  });
});

describe('buildOrderBy', () => {
  it('returns undefined without a sort field', () => {
    expect(buildOrderBy(undefined)).toBeUndefined();
  });

  it('allows allowlisted fields', () => {
    expect(buildOrderBy('createdAt', 'desc', ['createdAt', 'name'])).toEqual({
      createdAt: 'desc',
    });
  });

  it('throws a 400 AppError for non-allowlisted fields', () => {
    try {
      buildOrderBy('password', 'asc', ['createdAt', 'name']);
      expect.unreachable();
    } catch (error) {
      expect(isAppError(error)).toBe(true);
      expect((error as { statusCode: number }).statusCode).toBe(400);
    }
  });
});

describe('buildSelectFields', () => {
  it('allows allowlisted fields', () => {
    expect(buildSelectFields(['id', 'name'], ['id', 'name', 'email'])).toEqual({
      id: true,
      name: true,
    });
  });

  it('throws a 400 AppError when any field is not allowlisted', () => {
    expect(() => buildSelectFields(['id', 'password'], ['id', 'name'])).toThrowError(
      expect.objectContaining({ statusCode: 400 })
    );
  });

  it('returns undefined for empty input', () => {
    expect(buildSelectFields([])).toBeUndefined();
    expect(buildSelectFields(undefined)).toBeUndefined();
  });
});

describe('other helpers', () => {
  it('buildWhereClause drops empty values', () => {
    expect(buildWhereClause({ a: 1, b: '', c: null, d: undefined })).toEqual({ a: 1 });
  });

  it('calculateOffset computes the offset', () => {
    expect(calculateOffset(3, 20)).toBe(40);
  });

  it('normalizeSearchTerm strips non-word characters', () => {
    expect(normalizeSearchTerm('  Hello, World! ')).toBe('hello world');
  });

  it('buildSearchConditions builds insensitive contains clauses', () => {
    expect(buildSearchConditions('John', ['name', 'email'])).toEqual([
      { name: { contains: 'john', mode: 'insensitive' } },
      { email: { contains: 'john', mode: 'insensitive' } },
    ]);
  });
});
