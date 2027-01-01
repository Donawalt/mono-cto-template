import { eq } from 'drizzle-orm';
import type { DbRepository } from '@myapp/types';
import * as schema from './schema';

type AnyTable = (typeof schema)[keyof typeof schema] & { id: unknown };

/**
 * Drizzle adapter for the DbRepository port (SCHEMA_BRIDGE.md decision 4).
 * `table` is the export name in packages/db/src/schema.ts (e.g. 'products').
 */
export function createDbRepository(db: {
  select: () => { from: (t: AnyTable) => { where: (cond: unknown) => { limit: (n: number) => Promise<unknown[]> } } };
}): DbRepository {
  return {
    async findById<T>(table: string, id: string): Promise<T | undefined> {
      const t = (schema as unknown as Record<string, AnyTable>)[table];
      if (!t) throw new Error(`createDbRepository: unknown table '${table}'`);
      const rows = await db.select().from(t).where(eq(t.id as never, id)).limit(1);
      return rows[0] as T | undefined;
    },
  };
}
