export declare function hashPassword(password: string, salt?: string): Promise<{
    hash: string;
    salt: string;
}>;
export declare function verifyPassword(password: string, hash: string, salt: string): Promise<boolean>;
export declare function hashString(input: string, algorithm?: 'sha256' | 'sha512'): string;
export interface EncryptedData {
    encrypted: string;
    iv: string;
    tag: string;
    salt: string;
}
export declare function encrypt(text: string, secretKey: string): EncryptedData;
export declare function decrypt(encryptedData: EncryptedData, secretKey: string): string | null;
export declare function generateRandomString(length?: number): string;
export declare function generateUUID(): string;
