import { OpenAPIHono } from '@hono/zod-openapi';
import { swaggerUI } from '@hono/swagger-ui';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import Stripe from 'stripe';
import { AppError, createAuthToken, createValidationError, errorFormatter, hashPassword, verifyPassword } from '@myapp/server-utils';
import { rateLimit } from './middleware/rate-limit.js';
import { requireAuth, type AuthVariables } from './middleware/auth.js';
import { healthRoute } from './routes/health.js';
import { listCatalogOptionsRoute } from './routes/catalog.js';
import { loginRoute, registerRoute } from './routes/auth.js';
import { createUserRoute, deleteUserRoute, getUserRoute, listUsersRoute, updateUserRoute } from './routes/users.js';
import {
  createProductRoute,
  deleteProductRoute,
  getProductRoute,
  listProductsRoute,
  updateProductRoute,
} from './routes/products.js';
import { addCartItemRoute, getCartRoute, removeCartItemRoute } from './routes/cart.js';
import { checkoutRoute, listOrdersRoute, type StripeLike } from './routes/checkout.js';
import { createMemoryUserStore, type StoredUser, type UserStore } from './store/users.js';
import {
  createMemoryCartStore,
  createMemoryOrderStore,
  createMemoryProductStore,
  type CartStore,
  type OrderStore,
  type ProductStore,
  type StoredProduct,
} from './store/commerce.js';

export interface AppOptions {
  store?: UserStore;
  products?: ProductStore;
  orders?: OrderStore;
  carts?: CartStore;
  stripe?: StripeLike;
  stripeWebhookSecret?: string;
  appUrl?: string;
}

function toPublicUser(user: StoredUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function toPublicProduct(product: StoredProduct) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    priceCents: product.priceCents,
    currency: product.currency,
    stock: product.stock,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

async function buildCart(carts: CartStore, products: ProductStore, userId: string) {
  const lines = carts.get(userId) ?? new Map<string, number>();
  const items = [];
  let totalCents = 0;
  let currency = 'usd';
  for (const [productId, quantity] of lines) {
    const product = await products.findById(productId);
    if (!product) continue;
    const lineTotalCents = product.priceCents * quantity;
    totalCents += lineTotalCents;
    currency = product.currency;
    items.push({ product: toPublicProduct(product), quantity, lineTotalCents });
  }
  return { items, totalCents, currency };
}

export function createApp(options: AppOptions = {}) {
  const store = options.store ?? createMemoryUserStore();
  const products = options.products ?? createMemoryProductStore();
  const orders = options.orders ?? createMemoryOrderStore();
  const carts = options.carts ?? createMemoryCartStore();
  const stripe =
    options.stripe ??
    (process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : undefined);
  const stripeWebhookSecret = options.stripeWebhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET ?? '';
  const appUrl = options.appUrl ?? process.env.APP_URL ?? 'http://localhost:5173';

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

  app.openAPIRegistry.registerComponent('securitySchemes', 'bearerAuth', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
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

  app.openapi(listCatalogOptionsRoute, async (c) => {
    const { data } = await products.list(1, 100);
    return c.json(data.map((p) => ({ id: p.id, label: p.name })), 200);
  });

  app.openapi(listProductsRoute, async (c) => {
    const { page, limit, search } = c.req.valid('query');
    const { data, total } = await products.list(page, limit, search);
    return c.json(
      {
        success: true,
        data: data.map(toPublicProduct),
        pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      },
      200
    );
  });

  app.openapi(getProductRoute, async (c) => {
    const { id } = c.req.valid('param');
    const product = await products.findById(id);
    if (!product) {
      throw new AppError('NOT_FOUND', 'Product not found', 404);
    }
    return c.json({ success: true, data: toPublicProduct(product) }, 200);
  });

  app.openapi(createProductRoute, async (c) => {
    await requireAuth(c, async () => {});
    const body = c.req.valid('json');
    const product = await products.create(body);
    return c.json({ success: true, data: toPublicProduct(product) }, 201);
  });

  app.openapi(updateProductRoute, async (c) => {
    await requireAuth(c, async () => {});
    const { id } = c.req.valid('param');
    const body = c.req.valid('json');
    const product = await products.update(id, body);
    if (!product) {
      throw new AppError('NOT_FOUND', 'Product not found', 404);
    }
    return c.json({ success: true, data: toPublicProduct(product) }, 200);
  });

  app.openapi(deleteProductRoute, async (c) => {
    await requireAuth(c, async () => {});
    const { id } = c.req.valid('param');
    const removed = await products.remove(id);
    if (!removed) {
      throw new AppError('NOT_FOUND', 'Product not found', 404);
    }
    return c.body(null, 204);
  });

  app.openapi(getCartRoute, async (c) => {
    await requireAuth(c, async () => {});
    const user = c.get('user');
    const cart = await buildCart(carts, products, user.userId);
    return c.json({ success: true, data: cart }, 200);
  });

  app.openapi(addCartItemRoute, async (c) => {
    await requireAuth(c, async () => {});
    const user = c.get('user');
    const { productId, quantity } = c.req.valid('json');
    const product = await products.findById(productId);
    if (!product) {
      throw new AppError('NOT_FOUND', 'Product not found', 404);
    }
    const userCart = carts.get(user.userId) ?? new Map<string, number>();
    userCart.set(productId, quantity);
    carts.set(user.userId, userCart);
    const cart = await buildCart(carts, products, user.userId);
    return c.json({ success: true, data: cart }, 200);
  });

  app.openapi(removeCartItemRoute, async (c) => {
    await requireAuth(c, async () => {});
    const user = c.get('user');
    const { productId } = c.req.valid('param');
    const userCart = carts.get(user.userId);
    userCart?.delete(productId);
    const cart = await buildCart(carts, products, user.userId);
    return c.json({ success: true, data: cart }, 200);
  });

  app.openapi(checkoutRoute, async (c) => {
    await requireAuth(c, async () => {});
    if (!stripe) {
      throw new AppError('SERVICE_UNAVAILABLE', 'Stripe is not configured (set STRIPE_SECRET_KEY)', 503);
    }
    const user = c.get('user');
    const { items } = c.req.valid('json');

    const lineItems = [];
    let totalCents = 0;
    let currency = 'usd';
    const orderItems = [];
    for (const item of items) {
      const product = await products.findById(item.productId);
      if (!product) {
        throw new AppError('NOT_FOUND', `Product not found: ${item.productId}`, 404);
      }
      if (product.stock < item.quantity) {
        throw new AppError('CONFLICT', `Insufficient stock for ${product.name}`, 409);
      }
      currency = product.currency;
      totalCents += product.priceCents * item.quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
      });
      lineItems.push({
        quantity: item.quantity,
        price_data: {
          currency: product.currency,
          unit_amount: product.priceCents,
          product_data: { name: product.name, description: product.description.slice(0, 200) },
        },
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel`,
      metadata: { userId: user.userId, items: JSON.stringify(items) },
    });

    await orders.create({
      userId: user.userId,
      items: orderItems,
      totalCents,
      currency,
      status: 'pending',
      stripeSessionId: session.id,
    });

    return c.json({ success: true, data: { sessionId: session.id, url: session.url ?? '' } }, 200);
  });

  app.openapi(listOrdersRoute, async (c) => {
    await requireAuth(c, async () => {});
    const user = c.get('user');
    const userOrders = await orders.listByUser(user.userId);
    return c.json(
      {
        success: true,
        data: userOrders.map((o) => ({ ...o, createdAt: o.createdAt.toISOString() })),
      },
      200
    );
  });

  app.post('/api/webhooks/stripe', async (c) => {
    if (!stripe || !stripeWebhookSecret) {
      throw new AppError('SERVICE_UNAVAILABLE', 'Stripe webhook is not configured', 503);
    }
    const signature = c.req.header('stripe-signature');
    if (!signature) {
      throw new AppError('BAD_REQUEST', 'Missing stripe-signature header', 400);
    }
    const rawBody = await c.req.text();
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, stripeWebhookSecret);
    } catch {
      throw new AppError('BAD_REQUEST', 'Invalid webhook signature', 400);
    }
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.metadata?.userId;
      const items = JSON.parse(session.metadata?.items ?? '[]') as { productId: string; quantity: number }[];
      if (userId && items.length > 0) {
        const orderItems = [];
        let totalCents = 0;
        for (const item of items) {
          const product = await products.findById(item.productId);
          if (!product) continue;
          totalCents += product.priceCents * item.quantity;
          orderItems.push({
            productId: product.id,
            name: product.name,
            quantity: item.quantity,
            unitPriceCents: product.priceCents,
          });
        }
        await orders.create({
          userId,
          items: orderItems,
          totalCents,
          currency: session.currency ?? 'usd',
          status: 'paid',
          stripeSessionId: session.id,
        });
      }
    }
    return c.json({ received: true }, 200);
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
