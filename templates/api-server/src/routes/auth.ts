import { createRoute, z } from '@hono/zod-openapi';
import { API } from '@myapp/types/api';

export const UserResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(100),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const AuthSuccessSchema = z.object({
  success: z.literal(true),
  data: z.object({
    token: z.string(),
    user: UserResponseSchema,
  }),
});

export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    statusCode: z.number(),
    details: z.unknown().optional(),
  }),
});

export const registerRoute = createRoute({
  method: 'post',
  path: '/api/auth/register',
  tags: ['auth'],
  summary: 'Register a new user',
  request: {
    body: {
      content: { 'application/json': { schema: API.Validators.CreateUserSchema } },
    },
  },
  responses: {
    201: {
      description: 'User registered',
      content: { 'application/json': { schema: AuthSuccessSchema } },
    },
    400: { description: 'Validation failed', content: { 'application/json': { schema: ErrorResponseSchema } } },
    409: { description: 'Email already registered', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

export const loginRoute = createRoute({
  method: 'post',
  path: '/api/auth/login',
  tags: ['auth'],
  summary: 'Log in and receive a JWT',
  request: {
    body: {
      content: { 'application/json': { schema: API.Validators.LoginSchema } },
    },
  },
  responses: {
    200: {
      description: 'Login successful',
      content: { 'application/json': { schema: AuthSuccessSchema } },
    },
    400: { description: 'Validation failed', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: 'Invalid credentials', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});
