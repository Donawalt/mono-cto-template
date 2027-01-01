import { z, ZodSchema } from 'zod';
import { createValidationError } from '../error';
export function validateRequestBody(schema, data) {
    const result = schema.safeParse(data);
    if (!result.success) {
        const errors = result.error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
        }));
        throw createValidationError('Request validation failed', errors);
    }
    return result.data;
}
export function createValidationErrorFromZod(error) {
    const errors = error.errors.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
    }));
    return createValidationError('Validation failed', errors);
}
export function isValidObjectId(id) {
    return /^[0-9a-fA-F]{24}$/.test(id);
}
export function isValidUUID(uuid) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
}
export function normalizeEmail(email) {
    return email.toLowerCase().trim();
}
export function normalizeUsername(username) {
    return username.toLowerCase().trim();
}
export function validateField(value, rules) {
    const errors = [];
    if (rules.required && (value === null || value === undefined || value === '')) {
        errors.push('This field is required');
    }
    if (typeof value === 'string') {
        if (rules.minLength && value.length < rules.minLength) {
            errors.push(`Minimum length is ${rules.minLength}`);
        }
        if (rules.maxLength && value.length > rules.maxLength) {
            errors.push(`Maximum length is ${rules.maxLength}`);
        }
        if (rules.pattern && !rules.pattern.test(value)) {
            errors.push('Invalid format');
        }
    }
    if (rules.custom && !rules.custom(value)) {
        errors.push('Custom validation failed');
    }
    return {
        valid: errors.length === 0,
        errors,
    };
}
