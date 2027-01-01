import { z } from 'zod';
import type { ContentRepository } from '@myapp/types/ports';

export interface SanityLikeClient {
  fetch<T>(query: string, params?: Record<string, unknown>): Promise<T>;
}

/**
 * Sanity adapter for the ContentRepository port (SCHEMA_BRIDGE.md decision 4).
 * Every GROQ result is parsed with the given Zod schema at the boundary —
 * the Content Lake is schemaless, Zod is the safety net.
 */
export function createContentRepository(client: SanityLikeClient): ContentRepository {
  return {
    async queryOne<T>(query: string, schema: z.ZodType<T>, params?: Record<string, unknown>): Promise<T | null> {
      const row: unknown = await client.fetch(query, params);
      if (row == null) return null;
      return schema.parse(row);
    },
    async queryAll<T>(query: string, schema: z.ZodType<T>, params?: Record<string, unknown>): Promise<T[]> {
      const rows: unknown = await client.fetch(query, params);
      return z.array(schema).parse(rows);
    },
  };
}
