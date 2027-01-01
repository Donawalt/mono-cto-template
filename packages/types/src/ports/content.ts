import { z } from 'zod';

/**
 * Hexagonal ports for the schema bridge (see SCHEMA_BRIDGE.md).
 * Domain/application code depends only on these interfaces; Sanity and Drizzle
 * adapters live at the edges (apps/*, packages/db).
 */

export interface ContentRepository {
  queryOne<T>(query: string, schema: z.ZodType<T>, params?: Record<string, unknown>): Promise<T | null>;
  queryAll<T>(query: string, schema: z.ZodType<T>, params?: Record<string, unknown>): Promise<T[]>;
}

export interface DbRepository {
  findById<T>(table: string, id: string): Promise<T | undefined>;
}
