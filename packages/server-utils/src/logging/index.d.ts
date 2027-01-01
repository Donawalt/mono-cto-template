export declare enum LogLevel {
    DEBUG = "debug",
    INFO = "info",
    WARN = "warn",
    ERROR = "error"
}
export interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: string;
    context?: Record<string, unknown>;
    error?: Error;
}
export interface Logger {
    debug(message: string, context?: Record<string, unknown>): void;
    info(message: string, context?: Record<string, unknown>): void;
    warn(message: string, context?: Record<string, unknown>): void;
    error(message: string, error?: Error, context?: Record<string, unknown>): void;
}
export declare function redactSensitiveData<T>(value: T): T;
export declare function createLogger(namespace?: string): Logger;
export declare const logger: Logger;
export declare function logError(error: Error, context?: Record<string, unknown>): void;
export declare function logInfo(message: string, context?: Record<string, unknown>): void;
export declare function logDebug(message: string, context?: Record<string, unknown>): void;
export declare function logWarn(message: string, context?: Record<string, unknown>): void;
