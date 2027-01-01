import { useQuery } from '@tanstack/react-query';
import { ApiUsersListSchema, type ApiUser } from '../types';
import { demoUsers } from '../data/demo';

const API_URL = String(import.meta.env.VITE_API_URL ?? 'http://localhost:3000');

export async function fetchUsers(): Promise<ApiUser[]> {
  try {
    const res = await fetch(`${API_URL}/api/users?page=1&limit=50`);
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const body = ApiUsersListSchema.parse(await res.json());
    return body.data;
  } catch {
    return demoUsers;
  }
}

export function useUsers() {
  return useQuery({ queryKey: ['users'], queryFn: fetchUsers });
}

export async function login(email: string, password: string): Promise<{ token: string }> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const body = (await res.json()) as { success: boolean; data?: { token: string }; error?: { message: string } };
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.error?.message ?? 'Login failed');
  }
  return { token: body.data.token };
}
