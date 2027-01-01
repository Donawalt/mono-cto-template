import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js';
import { drizzle as drizzleMySQL } from 'drizzle-orm/mysql2';
import { drizzle as drizzleSQLite } from 'drizzle-orm/better-sqlite3';
export * from './schema';
export function createDatabase(config) {
    switch (config.type) {
        case 'postgres':
            return drizzlePostgres(config.connection);
        case 'mysql':
            return drizzleMySQL(config.connection);
        case 'sqlite':
            return drizzleSQLite(config.connection);
        default:
            throw new Error(`Unsupported database type: ${config.type}`);
    }
}
export { sql, eq, and, or, not, gt, gte, lt, lte, like, ilike } from 'drizzle-orm';
