export interface TokenPayload {
    userId: string;
    email: string;
    iat: number;
    exp: number;
}
export interface Session {
    id: string;
    userId: string;
    token: string;
    expiresAt: Date;
    createdAt: Date;
}
export declare function createAuthToken(payload: Omit<TokenPayload, 'iat' | 'exp'>, expiresInSeconds?: number, secret?: string): Promise<string>;
export declare function verifyToken(token: string, secret?: string): Promise<TokenPayload | null>;
export declare function createSession(userId: string, expiresInSeconds?: number): Session;
export declare function hashToken(token: string): string;
export declare function generateApiKey(): string;
export declare function generateSecureToken(length?: number): string;
export declare function isSessionExpired(session: Session): boolean;
