export class AppError extends Error {
    code;
    statusCode;
    details;
    constructor(code, message, statusCode = 500, details) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'AppError';
        Error.captureStackTrace(this, this.constructor);
    }
}
export function createError(code, message, statusCode = 500, details) {
    return new AppError(code, message, statusCode, details);
}
export function isAppError(error) {
    return error instanceof AppError;
}
export function toErrorResponse(error) {
    if (isAppError(error)) {
        return {
            success: false,
            error: {
                code: error.code,
                message: error.message,
                statusCode: error.statusCode,
                details: error.details,
            },
        };
    }
    return {
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: 'An unexpected error occurred',
            statusCode: 500,
        },
    };
}
export function asyncHandler(fn) {
    return async (...args) => {
        try {
            return await fn(...args);
        }
        catch (error) {
            if (isAppError(error)) {
                throw error;
            }
            const response = toErrorResponse(error);
            throw createError(response.error.code, response.error.message, response.error.statusCode, error);
        }
    };
}
export function errorFormatter(error) {
    return toErrorResponse(error);
}
export const ErrorCodes = {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
    AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    BAD_REQUEST: 'BAD_REQUEST',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
    RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
};
export function createValidationError(message, details) {
    return createError(ErrorCodes.VALIDATION_ERROR, message, 400, details);
}
export function createAuthenticationError(message = 'Authentication required') {
    return createError(ErrorCodes.AUTHENTICATION_ERROR, message, 401);
}
export function createAuthorizationError(message = 'Insufficient permissions') {
    return createError(ErrorCodes.AUTHORIZATION_ERROR, message, 403);
}
export function createNotFoundError(resource) {
    return createError(ErrorCodes.NOT_FOUND, `${resource} not found`, 404);
}
export function createConflictError(message) {
    return createError(ErrorCodes.CONFLICT, message, 409);
}
