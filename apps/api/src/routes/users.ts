import { createRoute, z } from '@hono/zod-openapi';
import { API } from '@myapp/types/api';
import { ErrorResponseSchema, UserResponseSchema } from './auth.js';

const IdParamSchema = z.object({ id: z.string().uuid() });

const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

const UsersListSchema = z.object({
  success: z.literal(true),
  data: z.array(UserResponseSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

const UserSuccessSchema = z.object({
  success: z.literal(true),
  data: UserResponseSchema,
});

export const listUsersRoute = createRoute({
  method: 'get',
  path: '/api/users',
  tags: ['users'],
  summary: 'List users (paginated)',
  request: { query: PaginationQuerySchema },
  responses: {
    200: {
      description: 'Paginated users',
      content: { 'application/json': { schema: UsersListSchema } },
    },
  },
});

export const createUserRoute = createRoute({
  method: 'post',
  path: '/api/users',
  tags: ['users'],
  summary: 'Create a user (requires auth)',
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: { 'application/json': { schema: API.Validators.CreateUserSchema } },
    },
  },
  responses: {
    201: { description: 'User created', content: { 'application/json': { schema: UserSuccessSchema } } },
    400: { description: 'Validation failed', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorResponseSchema } } },
    409: { description: 'Email already registered', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

export const getUserRoute = createRoute({
  method: 'get',
  path: '/api/users/{id}',
  tags: ['users'],
  summary: 'Get a user by id',
  request: { params: IdParamSchema },
  responses: {
    200: { description: 'User', content: { 'application/json': { schema: UserSuccessSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

export const updateUserRoute = createRoute({
  method: 'patch',
  path: '/api/users/{id}',
  tags: ['users'],
  summary: 'Update a user (requires auth)',
  security: [{ bearerAuth: [] }],
  request: {
    params: IdParamSchema,
    body: {
      content: { 'application/json': { schema: API.Validators.UpdateUserSchema } },
    },
  },
  responses: {
    200: { description: 'Updated user', content: { 'application/json': { schema: UserSuccessSchema } } },
    400: { description: 'Validation failed', content: { 'application/json': { schema: ErrorResponseSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

export const deleteUserRoute = createRoute({
  method: 'delete',
  path: '/api/users/{id}',
  tags: ['users'],
  summary: 'Delete a user (requires auth)',
  security: [{ bearerAuth: [] }],
  request: { params: IdParamSchema },
  responses: {
    204: { description: 'Deleted' },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});
