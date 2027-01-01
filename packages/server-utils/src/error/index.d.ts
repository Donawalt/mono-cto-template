export declare class AppError extends Error {
    code: string;
    statusCode: number;
    details?: unknown | undefined;
    constructor(code: string, message: string, statusCode?: number, details?: unknown | undefined);
}
export declare function createError(code: string, message: string, statusCode?: number, details?: unknown): AppError;
export declare function isAppError(error: unknown): error is AppError;
export type AsyncFunction<T = unknown> = (...args: unknown[]) => Promise<T>;
export interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        statusCode: number;
        details?: unknown;
    };
}
export declare function toErrorResponse(error: unknown): ErrorResponse;
export declare function asyncHandler<T>(fn: AsyncFunction<T>): (...args: unknown[]) => Promise<T>;
export declare function errorFormatter(error: unknown): ErrorResponse;
export declare const ErrorCodes: {
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
    readonly AUTHENTICATION_ERROR: "AUTHENTICATION_ERROR";
    readonly AUTHORIZATION_ERROR: "AUTHORIZATION_ERROR";
    readonly NOT_FOUND: "NOT_FOUND";
    readonly CONFLICT: "CONFLICT";
    readonly BAD_REQUEST: "BAD_REQUEST";
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
    readonly SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE";
    readonly RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED";
};
export declare function createValidationError(message: string, details?: unknown): AppError;
export declare function createAuthenticationError(message?: string): AppError;
export declare function createAuthorizationError(message?: string): AppError;
export declare function createNotFoundError(resource: string): AppError;
export declare function createConflictError(message: string): AppError;
