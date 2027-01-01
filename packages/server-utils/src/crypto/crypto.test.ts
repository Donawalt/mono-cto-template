import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, encrypt, decrypt, generateUUID } from './index';

describe('hashPassword / verifyPassword', () => {
  it('round-trips a password', async () => {
    const { hash, salt } = await hashPassword('correct horse battery staple');

    expect(hash).toMatch(/^[0-9a-f]{128}$/);
    expect(salt).toMatch(/^[0-9a-f]{32}$/);
    expect(await verifyPassword('correct horse battery staple', hash, salt)).toBe(true);
  });

  it('rejects a wrong password', async () => {
    const { hash, salt } = await hashPassword('right-password');

    expect(await verifyPassword('wrong-password', hash, salt)).toBe(false);
  });

  it('rejects a tampered hash without throwing', async () => {
    const { hash, salt } = await hashPassword('right-password');
    const tampered = (hash[0] === '0' ? '1' : '0') + hash.slice(1);

    expect(await verifyPassword('right-password', tampered, salt)).toBe(false);
  });
});

describe('encrypt / decrypt', () => {
  it('round-trips text with AES-256-GCM and a per-call HKDF salt', () => {
    const key = 'super-secret-key';
    const encrypted = encrypt('hello world', key);

    expect(encrypted.encrypted).not.toContain('hello world');
    expect(encrypted.salt).toMatch(/^[0-9a-f]{32}$/);
    expect(encrypt('hello world', key).salt).not.toBe(encrypted.salt);
    expect(decrypt(encrypted, key)).toBe('hello world');
  });

  it('returns null for a tampered tag, salt, or wrong key', () => {
    const encrypted = encrypt('hello world', 'key-one');

    const flip = (hex: string) => (hex[0] === '0' ? '1' : '0') + hex.slice(1);
    expect(decrypt({ ...encrypted, tag: flip(encrypted.tag) }, 'key-one')).toBeNull();
    expect(decrypt({ ...encrypted, salt: flip(encrypted.salt) }, 'key-one')).toBeNull();
    expect(decrypt(encrypted, 'key-two')).toBeNull();
  });
});

describe('generateUUID', () => {
  it('produces valid v4 UUIDs', () => {
    const uuid = generateUUID();

    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(generateUUID()).not.toBe(uuid);
  });
});
