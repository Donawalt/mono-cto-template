'use server';

import { cookies } from 'next/headers';
import { API } from '@myapp/types';
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from '../lib/auth';
import { createMemoryUserService } from '../lib/users';

const users = createMemoryUserService();

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

function toErrorResult(error: unknown): ActionResult<never> {
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    const e = error as { code: string; message: string };
    return { success: false, error: { code: e.code, message: e.message } };
  }
  return { success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } };
}

export async function registerAction(input: API.Requests.CreateUser): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await users.register(input);
    return { success: true, data: { id: user.id } };
  } catch (error) {
    return toErrorResult(error);
  }
}

export async function loginAction(input: API.Requests.Login): Promise<ActionResult<{ id: string }>> {
  try {
    const { user, token } = await users.login(input);
    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_TTL_SECONDS,
      path: '/',
    });
    return { success: true, data: { id: user.id } };
  } catch (error) {
    return toErrorResult(error);
  }
}
