import { createHash, randomBytes } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';

export interface TokenPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

const JWT_ISSUER = 'myapp';
const JWT_AUDIENCE = 'myapp';
const MIN_SECRET_LENGTH = 32;

function getSecretKey(secret?: string): Uint8Array {
  const resolved = secret ?? process.env.AUTH_SECRET;
  if (!resolved || resolved.length < MIN_SECRET_LENGTH) {
    throw new Error(`AUTH_SECRET must be set and at least ${MIN_SECRET_LENGTH} characters long`);
  }
  return new TextEncoder().encode(resolved);
}

export async function createAuthToken(
  payload: Omit<TokenPayload, 'iat' | 'exp'>,
  expiresInSeconds: number = 86400,
  secret?: string
): Promise<string> {
  const key = getSecretKey(secret);

  return new SignJWT({ userId: payload.userId, email: payload.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setJti(randomBytes(16).toString('hex'))
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + expiresInSeconds)
    .sign(key);
}

export async function verifyToken(token: string, secret?: string): Promise<TokenPayload | null> {
  try {
    const key = getSecretKey(secret);
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    return {
      userId: payload.userId as string,
      email: payload.email as string,
      iat: payload.iat ?? 0,
      exp: payload.exp ?? 0,
    };
  } catch {
    return null;
  }
}

export function createSession(userId: string, expiresInSeconds: number = 86400): Session {
  const token = randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiresInSeconds * 1000);

  return {
    id: randomBytes(16).toString('hex'),
    userId,
    token,
    expiresAt,
    createdAt: now,
  };
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function generateApiKey(): string {
  return randomBytes(32).toString('hex');
}

export function generateSecureToken(length: number = 32): string {
  return randomBytes(length).toString('base64url');
}

export function isSessionExpired(session: Session): boolean {
  return new Date() > session.expiresAt;
}
