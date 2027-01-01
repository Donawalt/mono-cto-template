import type { MiddlewareHandler } from 'hono';
import { AppError } from '@myapp/server-utils';

export interface RateLimitStore {
  increment(key: string, windowMs: number): { count: number; resetAt: number };
}

export class MemoryRateLimitStore implements RateLimitStore {
  private hits = new Map<string, { count: number; resetAt: number }>();

  increment(key: string, windowMs: number) {
    const now = Date.now();
    let entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      this.hits.set(key, entry);
    }
    entry.count += 1;
    return entry;
  }
}

export interface RateLimitOptions {
  windowMs?: number;
  max?: number;
  store?: RateLimitStore;
  keyExtractor?: (c: Parameters<MiddlewareHandler>[0]) => string;
}

export function defaultKeyExtractor(c: Parameters<MiddlewareHandler>[0]): string {
  const forwarded = c.req.header('x-forwarded-for');
  if (forwarded) {
    const ips = forwarded.split(',').map((ip) => ip.trim());
    return ips[ips.length - 1] ?? 'unknown';
  }
  return c.req.header('x-real-ip') ?? 'unknown';
}

export function rateLimit({
  windowMs = 60_000,
  max = 100,
  store = new MemoryRateLimitStore(),
  keyExtractor = defaultKeyExtractor,
}: RateLimitOptions = {}): MiddlewareHandler {
  return async (c, next) => {
    const { count } = store.increment(keyExtractor(c), windowMs);
    if (count > max) {
      throw new AppError('RATE_LIMITED', 'Too many requests, please try again later', 429);
    }
    await next();
  };
}
