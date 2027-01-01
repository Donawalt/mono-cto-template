import type { Context, Next } from 'hono';
import { AppError, verifyToken, type TokenPayload } from '@myapp/server-utils';

export interface AuthVariables {
  user: TokenPayload;
}

export async function requireAuth(c: Context<{ Variables: AuthVariables }>, next: Next): Promise<void> {
  const header = c.req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError('UNAUTHORIZED', 'Missing bearer token', 401);
  }
  const payload = await verifyToken(header.slice('Bearer '.length));
  if (!payload) {
    throw new AppError('UNAUTHORIZED', 'Invalid or expired token', 401);
  }
  c.set('user', payload);
  await next();
}
