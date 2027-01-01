import { randomUUID } from 'node:crypto';

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
}

export interface UserStore {
  create(input: CreateUserInput): Promise<StoredUser>;
  findByEmail(email: string): Promise<StoredUser | null>;
  findById(id: string): Promise<StoredUser | null>;
  list(page: number, limit: number): Promise<{ data: StoredUser[]; total: number }>;
  update(id: string, patch: UpdateUserInput): Promise<StoredUser | null>;
  remove(id: string): Promise<boolean>;
}

export function createMemoryUserStore(): UserStore {
  const users = new Map<string, StoredUser>();

  return {
    async create(input) {
      const now = new Date();
      const user: StoredUser = { id: randomUUID(), ...input, createdAt: now, updatedAt: now };
      users.set(user.id, user);
      return user;
    },
    async findByEmail(email) {
      const normalized = email.toLowerCase().trim();
      for (const user of users.values()) {
        if (user.email.toLowerCase() === normalized) return user;
      }
      return null;
    },
    async findById(id) {
      return users.get(id) ?? null;
    },
    async list(page, limit) {
      const all = [...users.values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      return { data: all.slice((page - 1) * limit, page * limit), total: all.length };
    },
    async update(id, patch) {
      const user = users.get(id);
      if (!user) return null;
      const updated: StoredUser = { ...user, ...patch, updatedAt: new Date() };
      users.set(id, updated);
      return updated;
    },
    async remove(id) {
      return users.delete(id);
    },
  };
}

async function createDrizzleUserStore(databaseUrl: string): Promise<UserStore> {
  const { default: postgres } = await import('postgres');
  const { drizzle } = await import('drizzle-orm/postgres-js');
  const { eq } = await import('drizzle-orm');
  const { users } = await import('@myapp/db');

  const client = postgres(databaseUrl);
  const db = drizzle(client);

  const toStored = (row: typeof users.$inferSelect): StoredUser => ({
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.passwordHash,
    passwordSalt: row.passwordSalt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });

  return {
    async create(input) {
      const [row] = await db.insert(users).values(input).returning();
      return toStored(row);
    },
    async findByEmail(email) {
      const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
      return row ? toStored(row) : null;
    },
    async findById(id) {
      const [row] = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return row ? toStored(row) : null;
    },
    async list(page, limit) {
      const rows = await db.select().from(users).orderBy(users.createdAt);
      return { data: rows.slice((page - 1) * limit, page * limit).map(toStored), total: rows.length };
    },
    async update(id, patch) {
      const [row] = await db
        .update(users)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      return row ? toStored(row) : null;
    },
    async remove(id) {
      const [row] = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
      return Boolean(row);
    },
  };
}

export async function createUserStore(): Promise<UserStore> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return createMemoryUserStore();
  try {
    return await createDrizzleUserStore(databaseUrl);
  } catch {
    return createMemoryUserStore();
  }
}
