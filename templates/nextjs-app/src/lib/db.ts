import { createDatabase } from '@myapp/db';
import postgres from 'postgres';

let db: ReturnType<typeof createDatabase> | null = null;

export function getDb() {
  if (db) return db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not set — point it at Postgres to enable the Drizzle store via @myapp/db');
  }
  db = createDatabase({ type: 'postgres', connection: postgres(url) });
  return db;
}
