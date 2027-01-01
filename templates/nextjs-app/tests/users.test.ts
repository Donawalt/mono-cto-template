import { describe, expect, it } from 'vitest';
import { createMemoryUserService } from '../src/lib/users';

const SECRET = 'test-secret-that-is-long-enough-32chars!';

describe('user service', () => {
  it('registers and logs in a user', async () => {
    const users = createMemoryUserService(SECRET);
    const user = await users.register({ email: 'A@B.com', name: 'Ann', password: 'password-123' });
    expect(user.id).toBeTruthy();
    expect(user.email).toBe('a@b.com');

    const { user: loggedIn, token } = await users.login({ email: 'a@b.com', password: 'password-123' });
    expect(loggedIn.id).toBe(user.id);
    expect(token).toBeTruthy();
  });

  it('rejects duplicate registration', async () => {
    const users = createMemoryUserService(SECRET);
    await users.register({ email: 'a@b.com', name: 'Ann', password: 'password-123' });
    await expect(users.register({ email: 'a@b.com', name: 'Other', password: 'password-123' })).rejects.toMatchObject({
      code: 'CONFLICT',
    });
  });

  it('rejects a wrong password', async () => {
    const users = createMemoryUserService(SECRET);
    await users.register({ email: 'a@b.com', name: 'Ann', password: 'password-123' });
    await expect(users.login({ email: 'a@b.com', password: 'wrong-password' })).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });

  it('validates input with the shared zod contracts', async () => {
    const users = createMemoryUserService(SECRET);
    await expect(
      users.register({ email: 'not-an-email', name: 'Ann', password: 'password-123' })
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('paginates the user list', async () => {
    const users = createMemoryUserService(SECRET);
    for (let i = 0; i < 5; i++) {
      await users.register({ email: `u${i}@b.com`, name: `User ${i}`, password: 'password-123' });
    }
    const page = await users.list(2, 2);
    expect(page.total).toBe(5);
    expect(page.data).toHaveLength(2);
  });
});
