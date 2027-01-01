import { OpenAPIHono } from '@hono/zod-openapi';
import { swaggerUI } from '@hono/swagger-ui';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { AppError, createAuthToken, createValidationError, errorFormatter, hashPassword, verifyPassword } from '@myapp/server-utils';
import { rateLimit } from './middleware/rate-limit.js';
import { requireAuth, type AuthVariables } from './middleware/auth.js';
import { healthRoute } from './routes/health.js';
import { loginRoute, registerRoute } from './routes/auth.js';
import { createUserRoute, deleteUserRoute, getUserRoute, listUsersRoute, updateUserRoute } from './routes/users.js';
import { createMemoryUserStore, type StoredUser, type UserStore } from './store/users.js';

function toPublicUser(user: StoredUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function createApp(store: UserStore = createMemoryUserStore()) {
  const app = new OpenAPIHono<{ Variables: AuthVariables }>({
    defaultHook: (result, c) => {
      if (result.success) return;
      const body = errorFormatter(
        createValidationError(
          'Validation failed',
          result.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
        )
      );
      return c.json(body, 400);
    },
  });

  app.use('/api/*', rateLimit());

  app.onError((err, c) => {
    const body = errorFormatter(err);
    const status = body.error.statusCode;
    const safeStatus = status >= 100 && status <= 599 ? status : 500;
    return c.json(body, safeStatus as ContentfulStatusCode);
  });

  app.notFound((c) => c.json(errorFormatter(new AppError('NOT_FOUND', 'Route not found', 404)), 404));

  app.openapi(healthRoute, (c) =>
    c.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() }, 200)
  );

  app.openapi(registerRoute, async (c) => {
    const body = c.req.valid('json');
    const existing = await store.findByEmail(body.email);
    if (existing) {
      throw new AppError('CONFLICT', 'Email already registered', 409);
    }
    const { hash, salt } = await hashPassword(body.password);
    const user = await store.create({ email: body.email, name: body.name, passwordHash: hash, passwordSalt: salt });
    const token = await createAuthToken({ userId: user.id, email: user.email });
    return c.json({ success: true, data: { token, user: toPublicUser(user) } }, 201);
  });

  app.openapi(loginRoute, async (c) => {
    const body = c.req.valid('json');
    const user = await store.findByEmail(body.email);
    const valid = user ? await verifyPassword(body.password, user.passwordHash, user.passwordSalt) : false;
    if (!user || !valid) {
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }
    const token = await createAuthToken({ userId: user.id, email: user.email });
    return c.json({ success: true, data: { token, user: toPublicUser(user) } }, 200);
  });

  app.openapi(listUsersRoute, async (c) => {
    const { page, limit } = c.req.valid('query');
    const { data, total } = await store.list(page, limit);
    return c.json(
      {
        success: true,
        data: data.map(toPublicUser),
        pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      },
      200
    );
  });

  app.openapi(createUserRoute, async (c) => {
    await requireAuth(c, async () => {});
    const body = c.req.valid('json');
    const existing = await store.findByEmail(body.email);
    if (existing) {
      throw new AppError('CONFLICT', 'Email already registered', 409);
    }
    const { hash, salt } = await hashPassword(body.password);
    const user = await store.create({ email: body.email, name: body.name, passwordHash: hash, passwordSalt: salt });
    return c.json({ success: true, data: toPublicUser(user) }, 201);
  });

  app.openapi(getUserRoute, async (c) => {
    const { id } = c.req.valid('param');
    const user = await store.findById(id);
    if (!user) {
      throw new AppError('NOT_FOUND', 'User not found', 404);
    }
    return c.json({ success: true, data: toPublicUser(user) }, 200);
  });

  app.openapi(updateUserRoute, async (c) => {
    await requireAuth(c, async () => {});
    const { id } = c.req.valid('param');
    const body = c.req.valid('json');
    const user = await store.update(id, body);
    if (!user) {
      throw new AppError('NOT_FOUND', 'User not found', 404);
    }
    return c.json({ success: true, data: toPublicUser(user) }, 200);
  });

  app.openapi(deleteUserRoute, async (c) => {
    await requireAuth(c, async () => {});
    const { id } = c.req.valid('param');
    const removed = await store.remove(id);
    if (!removed) {
      throw new AppError('NOT_FOUND', 'User not found', 404);
    }
    return c.body(null, 204);
  });

  app.get('/api/spec', (c) =>
    c.json(
      app.getOpenAPIDocument({
        openapi: '3.1.0',
        info: { title: 'MyApp API', version: '1.0.0', description: 'REST API generated from shared zod schemas' },
      })
    )
  );
  app.get('/docs', swaggerUI({ url: '/api/spec' }));

  return app;
}
