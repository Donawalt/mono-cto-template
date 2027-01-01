import type { MiddlewareHandler } from 'hono';
import { AppError } from '@myapp/server-utils';

interface RateLimitOptions {
  windowMs?: number;
  max?: number;
}

export function rateLimit({ windowMs = 60_000, max = 100 }: RateLimitOptions = {}): MiddlewareHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return async (c, next) => {
    const key = c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      throw new AppError('RATE_LIMITED', 'Too many requests, please try again later', 429);
    }
    await next();
  };
}
