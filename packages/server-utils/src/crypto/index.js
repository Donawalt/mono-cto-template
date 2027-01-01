import { createHash, randomBytes, randomUUID, createCipheriv, createDecipheriv, scrypt, timingSafeEqual, hkdfSync, } from 'crypto';
const SCRYPT_PARAMS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const SCRYPT_KEYLEN = 64;
function scryptAsync(password, salt, keylen, options) {
    return new Promise((resolve, reject) => {
        scrypt(password, salt, keylen, options, (err, derivedKey) => {
            if (err)
                reject(err);
            else
                resolve(derivedKey);
        });
    });
}
export async function hashPassword(password, salt) {
    const actualSalt = salt || randomBytes(16).toString('hex');
    const hash = await scryptAsync(password, actualSalt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
    return {
        hash: hash.toString('hex'),
        salt: actualSalt,
    };
}
export async function verifyPassword(password, hash, salt) {
    const { hash: newHash } = await hashPassword(password, salt);
    const newHashBuffer = Buffer.from(newHash, 'hex');
    const hashBuffer = Buffer.from(hash, 'hex');
    if (newHashBuffer.length !== hashBuffer.length) {
        return false;
    }
    return timingSafeEqual(newHashBuffer, hashBuffer);
}
export function hashString(input, algorithm = 'sha256') {
    return createHash(algorithm).update(input).digest('hex');
}
function deriveKey(secretKey, salt) {
    return Buffer.from(hkdfSync('sha256', secretKey, salt, 'myapp-encryption', 32));
}
export function encrypt(text, secretKey) {
    const salt = randomBytes(16);
    const key = deriveKey(secretKey, salt);
    const iv = randomBytes(16);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const tag = cipher.getAuthTag();
    return {
        encrypted,
        iv: iv.toString('hex'),
        tag: tag.toString('hex'),
        salt: salt.toString('hex'),
    };
}
export function decrypt(encryptedData, secretKey) {
    try {
        const salt = Buffer.from(encryptedData.salt, 'hex');
        const key = deriveKey(secretKey, salt);
        const iv = Buffer.from(encryptedData.iv, 'hex');
        const tag = Buffer.from(encryptedData.tag, 'hex');
        const decipher = createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAuthTag(tag);
        let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
    catch {
        return null;
    }
}
export function generateRandomString(length = 32) {
    return randomBytes(Math.ceil(length / 2))
        .toString('hex')
        .slice(0, length);
}
export function generateUUID() {
    return randomUUID();
}
