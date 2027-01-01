export var LogLevel;
(function (LogLevel) {
    LogLevel["DEBUG"] = "debug";
    LogLevel["INFO"] = "info";
    LogLevel["WARN"] = "warn";
    LogLevel["ERROR"] = "error";
})(LogLevel || (LogLevel = {}));
const SENSITIVE_KEYS = new Set([
    'password',
    'passwd',
    'token',
    'secret',
    'authorization',
    'cookie',
    'apikey',
    'api_key',
    'sessionid',
]);
export function redactSensitiveData(value) {
    if (Array.isArray(value)) {
        return value.map((item) => redactSensitiveData(item));
    }
    if (value !== null && typeof value === 'object') {
        const redacted = {};
        for (const [key, entryValue] of Object.entries(value)) {
            redacted[key] = SENSITIVE_KEYS.has(key.toLowerCase())
                ? '[REDACTED]'
                : redactSensitiveData(entryValue);
        }
        return redacted;
    }
    return value;
}
export function createLogger(namespace) {
    const formatLog = (entry) => {
        const prefix = namespace ? `[${namespace}]` : '';
        const contextStr = entry.context ? ` ${JSON.stringify(entry.context)}` : '';
        const errorStr = entry.error ? `\n${entry.error.stack}` : '';
        return `${entry.timestamp} ${prefix} [${entry.level.toUpperCase()}] ${entry.message}${contextStr}${errorStr}`;
    };
    const log = (level, message, error, context) => {
        const entry = {
            level,
            message,
            timestamp: new Date().toISOString(),
            context: context ? redactSensitiveData(context) : undefined,
            error,
        };
        const formatted = formatLog(entry);
        switch (level) {
            case LogLevel.DEBUG:
                console.debug(formatted);
                break;
            case LogLevel.INFO:
                console.info(formatted);
                break;
            case LogLevel.WARN:
                console.warn(formatted);
                break;
            case LogLevel.ERROR:
                console.error(formatted);
                break;
        }
    };
    return {
        debug: (message, context) => {
            log(LogLevel.DEBUG, message, undefined, context);
        },
        info: (message, context) => {
            log(LogLevel.INFO, message, undefined, context);
        },
        warn: (message, context) => {
            log(LogLevel.WARN, message, undefined, context);
        },
        error: (message, error, context) => {
            log(LogLevel.ERROR, message, error, context);
        },
    };
}
export const logger = createLogger();
export function logError(error, context) {
    logger.error(error.message, error, context);
}
export function logInfo(message, context) {
    logger.info(message, context);
}
export function logDebug(message, context) {
    logger.debug(message, context);
}
export function logWarn(message, context) {
    logger.warn(message, context);
}
