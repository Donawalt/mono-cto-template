import { API, type PaginatedResponse, type User } from '@myapp/types';

const DEFAULT_BASE_URL = 'http://localhost:3000';

export function apiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  return (fromEnv && fromEnv.trim()) || DEFAULT_BASE_URL;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
  });
  const body = (await res.json()) as API.Responses.Result<T>;
  if (!res.ok || !body.success) {
    const message = !body.success ? body.error.message : `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message);
  }
  return body.data;
}

export function healthCheck(): Promise<{ status: string }> {
  return request('/api/health');
}

export async function login(input: API.Requests.Login): Promise<{ token: string; user: User }> {
  return request(`${API.Endpoints.AUTH}/login`, {
    method: 'POST',
    body: JSON.stringify(API.Validators.LoginSchema.parse(input)),
  });
}

export async function listUsers(page = 1, limit = 20): Promise<PaginatedResponse<User>> {
  return request(`${API.Endpoints.USERS}?page=${page}&limit=${limit}`);
}
