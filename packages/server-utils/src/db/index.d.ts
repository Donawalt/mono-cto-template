import type { PaginationParams, PaginatedResponse } from '@myapp/types';
export declare function paginate<T>(items: T[], params: PaginationParams): PaginatedResponse<T>;
export type WhereClause = Record<string, unknown>;
export type OrderByClause = Record<string, 'asc' | 'desc'>;
export declare function buildWhereClause(filters: Record<string, unknown>): WhereClause;
export declare function buildOrderBy(sort?: string, order?: 'asc' | 'desc', allowedFields?: string[]): OrderByClause | undefined;
export declare function buildSelectFields(fields?: string[], allowedFields?: string[]): Record<string, boolean> | undefined;
export declare function calculateOffset(page: number, limit: number): number;
export declare function normalizeSearchTerm(term: string): string;
export declare function buildSearchConditions(searchTerm: string, searchableFields: string[]): Record<string, unknown>[];
export interface QueryOptions {
    page?: number;
    limit?: number;
    sort?: string;
    order?: 'asc' | 'desc';
    search?: string;
    searchFields?: string[];
    filters?: Record<string, unknown>;
}
export declare function buildQueryOptions(options: QueryOptions): {
    skip: number;
    take: number;
    orderBy: OrderByClause | undefined;
    where: {
        OR?: Record<string, unknown>[] | undefined;
    };
};
