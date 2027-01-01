import { randomUUID } from 'node:crypto';
import { API } from '@myapp/types';
import { AppError, hashPassword, verifyPassword } from '@myapp/server-utils';

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

interface StoredUser extends PublicUser {
  passwordHash: string;
  passwordSalt: string;
}

export interface UserService {
  register(input: API.Requests.CreateUser): Promise<PublicUser>;
  login(input: API.Requests.Login): Promise<{ user: PublicUser; token: string }>;
  list(page: number, limit: number): Promise<{ data: PublicUser[]; total: number }>;
}

function toPublic(user: StoredUser): PublicUser {
  return { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt };
}

export function createMemoryUserService(secret?: string): UserService {
  const users = new Map<string, StoredUser>();

  return {
    async register(input) {
      const parsed = API.Validators.CreateUserSchema.safeParse(input);
      if (!parsed.success) {
        throw new AppError('VALIDATION_ERROR', 'Invalid registration payload', 400, parsed.error.issues);
      }
      const email = parsed.data.email.toLowerCase().trim();
      for (const user of users.values()) {
        if (user.email === email) {
          throw new AppError('CONFLICT', 'A user with this email already exists', 409);
        }
      }
      const { hash, salt } = await hashPassword(parsed.data.password);
      const user: StoredUser = {
        id: randomUUID(),
        email,
        name: parsed.data.name,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: new Date(),
      };
      users.set(user.id, user);
      return toPublic(user);
    },

    async login(input) {
      const parsed = API.Validators.LoginSchema.safeParse(input);
      if (!parsed.success) {
        throw new AppError('VALIDATION_ERROR', 'Invalid login payload', 400, parsed.error.issues);
      }
      const email = parsed.data.email.toLowerCase().trim();
      const user = [...users.values()].find((u) => u.email === email) ?? null;
      if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt))) {
        throw new AppError('UNAUTHORIZED', 'Invalid email or password', 401);
      }
      const token = await issueToken(user, secret);
      return { user: toPublic(user), token };
    },

    async list(page, limit) {
      const all = [...users.values()].map(toPublic);
      const start = (page - 1) * limit;
      return { data: all.slice(start, start + limit), total: all.length };
    },
  };
}

async function issueToken(user: StoredUser, secret?: string): Promise<string> {
  const { issueSessionToken } = await import('./auth');
  return issueSessionToken(user.id, user.email, secret);
}
