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
    const tampered = `0${hash.slice(1)}`;

    expect(await verifyPassword('right-password', tampered, salt)).toBe(false);
  });
});

describe('encrypt / decrypt', () => {
  it('round-trips text with AES-256-GCM', () => {
    const key = 'super-secret-key';
    const encrypted = encrypt('hello world', key);

    expect(encrypted.encrypted).not.toContain('hello world');
    expect(decrypt(encrypted, key)).toBe('hello world');
  });

  it('returns null for a tampered tag or wrong key', () => {
    const encrypted = encrypt('hello world', 'key-one');

    expect(decrypt({ ...encrypted, tag: `0${encrypted.tag.slice(1)}` }, 'key-one')).toBeNull();
    expect(decrypt(encrypted, 'key-two')).toBeNull();
  });
});

describe('generateUUID', () => {
  it('produces valid UUID-shaped values', () => {
    const uuid = generateUUID();

    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(generateUUID()).not.toBe(uuid);
  });
});
