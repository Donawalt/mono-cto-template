import { createAuthToken, verifyToken, type TokenPayload } from '@myapp/server-utils';

export const SESSION_COOKIE = 'myapp_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24;

export async function issueSessionToken(
  userId: string,
  email: string,
  secret?: string
): Promise<string> {
  return createAuthToken({ userId, email }, SESSION_TTL_SECONDS, secret);
}

export async function readSessionToken(
  token: string,
  secret?: string
): Promise<TokenPayload | null> {
  return verifyToken(token, secret);
}
