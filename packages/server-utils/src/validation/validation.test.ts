import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import {
  validateRequestBody,
  createValidationErrorFromZod,
  isValidObjectId,
  isValidUUID,
  normalizeEmail,
  normalizeUsername,
  validateField,
} from './index';
import { isAppError } from '../error';

const schema = z.object({
  email: z.string().email(),
  age: z.number().int().min(0),
});

describe('validateRequestBody', () => {
  it('returns parsed data for valid input', () => {
    const data = validateRequestBody(schema, { email: 'a@b.com', age: 30 });

    expect(data).toEqual({ email: 'a@b.com', age: 30 });
  });

  it('throws an AppError with 400 on invalid input', () => {
    try {
      validateRequestBody(schema, { email: 'not-an-email', age: -1 });
      expect.unreachable();
    } catch (error) {
      expect(isAppError(error)).toBe(true);
      expect((error as { statusCode: number }).statusCode).toBe(400);
    }
  });
});

describe('createValidationErrorFromZod', () => {
  it('maps zod issues to validation error details', () => {
    const result = schema.safeParse({ email: 'bad', age: 1.5 });
    expect(result.success).toBe(false);
    if (!result.success) {
      const error = createValidationErrorFromZod(result.error);
      expect(error.statusCode).toBe(400);
      expect(error.details).toBeDefined();
    }
  });
});

describe('validators', () => {
  it('validates ObjectIds and UUIDs', () => {
    expect(isValidObjectId('507f1f77bcf86cd799439011')).toBe(true);
    expect(isValidObjectId('not-an-id')).toBe(false);
    expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isValidUUID('550e8400-e29b-61d4-a716-446655440000')).toBe(false);
    expect(isValidUUID('not-a-uuid')).toBe(false);
  });

  it('normalizes email and username', () => {
    expect(normalizeEmail('  User@Example.COM ')).toBe('user@example.com');
    expect(normalizeUsername('  AdminUser ')).toBe('adminuser');
  });

  it('validateField applies rules', () => {
    expect(validateField('ab', { required: true, minLength: 3 }).valid).toBe(false);
    expect(validateField('abc', { required: true, minLength: 3 }).valid).toBe(true);
    expect(validateField('', { required: true }).valid).toBe(false);
    expect(validateField('abc', { pattern: /^a/ }).valid).toBe(true);
    expect(validateField('abc', { custom: (v) => v === 'xyz' }).valid).toBe(false);
  });
});
