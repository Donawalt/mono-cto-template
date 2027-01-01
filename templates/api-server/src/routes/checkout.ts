import { createRoute, z } from '@hono/zod-openapi';
import type Stripe from 'stripe';

export type StripeLike = Pick<Stripe, 'checkout' | 'webhooks'>;

const CheckoutItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive().max(99),
});

const CheckoutBodySchema = z.object({
  items: z.array(CheckoutItemSchema).min(1).max(50),
});

const CheckoutResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    sessionId: z.string(),
    url: z.string().url(),
  }),
});

const OrderSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      name: z.string(),
      quantity: z.number().int().positive(),
      unitPriceCents: z.number().int().nonnegative(),
    })
  ),
  totalCents: z.number().int().nonnegative(),
  currency: z.string().length(3),
  status: z.enum(['pending', 'paid', 'failed']),
  stripeSessionId: z.string().nullable(),
  createdAt: z.string().datetime(),
});

const OrdersListSchema = z.object({
  success: z.literal(true),
  data: z.array(OrderSchema),
});

export const checkoutRoute = createRoute({
  method: 'post',
  path: '/api/checkout',
  tags: ['checkout'],
  summary: 'Create a Stripe Checkout Session for the given items (auth required)',
  security: [{ bearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: CheckoutBodySchema } } } },
  responses: {
    200: { description: 'Checkout session', content: { 'application/json': { schema: CheckoutResponseSchema } } },
  },
});

export const listOrdersRoute = createRoute({
  method: 'get',
  path: '/api/orders',
  tags: ['orders'],
  summary: 'List the authenticated user\'s orders',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'Orders', content: { 'application/json': { schema: OrdersListSchema } } },
  },
});
