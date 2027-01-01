import { z, ZodSchema } from 'zod';
import { createValidationError } from '../error';
export declare function validateRequestBody<T>(schema: ZodSchema<T>, data: unknown): T;
export declare function createValidationErrorFromZod(error: z.ZodError): ReturnType<typeof createValidationError>;
export declare function isValidObjectId(id: string): boolean;
export declare function isValidUUID(uuid: string): boolean;
export declare function normalizeEmail(email: string): string;
export declare function normalizeUsername(username: string): string;
export interface ValidationRules {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    custom?: (value: unknown) => boolean;
}
export declare function validateField(value: unknown, rules: ValidationRules): {
    valid: boolean;
    errors: string[];
};
