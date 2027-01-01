export * from './schema';
export type DatabaseType = 'postgres' | 'mysql' | 'sqlite';
export interface DatabaseConfig {
    type: DatabaseType;
    connection: unknown;
}
export declare function createDatabase(config: DatabaseConfig): (import("drizzle-orm/postgres-js").PostgresJsDatabase<Record<string, never>> & {
    $client: never;
}) | (import("drizzle-orm/mysql2").MySql2Database<Record<string, never>> & {
    $client: never;
}) | (import("drizzle-orm/better-sqlite3").BetterSQLite3Database<Record<string, never>> & {
    $client: import("better-sqlite3").Database;
});
export { sql, eq, and, or, not, gt, gte, lt, lte, like, ilike } from 'drizzle-orm';
