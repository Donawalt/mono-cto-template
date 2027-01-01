import { describe, it, expect } from 'vitest';
import {
  AppError,
  createError,
  isAppError,
  asyncHandler,
  errorFormatter,
  createValidationError,
} from './index';

describe('errorFormatter', () => {
  it('passes AppError details through to the client', () => {
    const error = createValidationError('bad input', { field: 'email' });
    const response = errorFormatter(error);

    expect(response.success).toBe(false);
    expect(response.error.code).toBe('VALIDATION_ERROR');
    expect(response.error.message).toBe('bad input');
    expect(response.error.statusCode).toBe(400);
    expect(response.error.details).toEqual({ field: 'email' });
  });

  it('hides internal error details from the client', () => {
    const response = errorFormatter(new Error('password mismatch at /db/users:5432'));

    expect(response.error.code).toBe('INTERNAL_ERROR');
    expect(response.error.message).toBe('An unexpected error occurred');
    expect(response.error.statusCode).toBe(500);
    expect(response.error.details).toBeUndefined();
    expect(JSON.stringify(response)).not.toContain('5432');
  });

  it('hides details of unknown non-Error values', () => {
    const response = errorFormatter('secret string failure');

    expect(response.error.code).toBe('INTERNAL_ERROR');
    expect(response.error.message).toBe('An unexpected error occurred');
    expect(response.error.details).toBeUndefined();
  });
});

describe('asyncHandler', () => {
  it('returns the wrapped result on success', async () => {
    const handler = asyncHandler(async () => 42);
    expect(await handler()).toBe(42);
  });

  it('rethrows AppError unchanged', async () => {
    const appError = createError('NOT_FOUND', 'User not found', 404);
    const handler = asyncHandler(async () => {
      throw appError;
    });

    await expect(handler()).rejects.toBe(appError);
  });

  it('wraps unexpected errors with a generic client message', async () => {
    const handler = asyncHandler(async () => {
      throw new Error('sensitive internals');
    });

    try {
      await handler();
      expect.unreachable();
    } catch (error) {
      expect(isAppError(error)).toBe(true);
      const appError = error as AppError;
      expect(appError.code).toBe('INTERNAL_ERROR');
      expect(appError.message).toBe('An unexpected error occurred');
      expect(appError.statusCode).toBe(500);
      expect(appError.details).toBeInstanceOf(Error);
    }
  });
});
