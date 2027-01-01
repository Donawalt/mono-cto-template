import { createRoute, z } from '@hono/zod-openapi';
import { ProductSchema } from './products.js';

const CartItemSchema = z.object({
  product: ProductSchema,
  quantity: z.number().int().positive(),
  lineTotalCents: z.number().int().nonnegative(),
});

export const CartSchema = z.object({
  success: z.literal(true),
  data: z.object({
    items: z.array(CartItemSchema),
    totalCents: z.number().int().nonnegative(),
    currency: z.string().length(3),
  }),
});

const AddItemBodySchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive().max(99),
});

const ItemParamSchema = z.object({ productId: z.string().uuid() });

export const getCartRoute = createRoute({
  method: 'get',
  path: '/api/cart',
  tags: ['cart'],
  summary: 'Get the authenticated user\'s cart',
  security: [{ bearerAuth: [] }],
  responses: {
    200: { description: 'Cart with priced lines', content: { 'application/json': { schema: CartSchema } } },
  },
});

export const addCartItemRoute = createRoute({
  method: 'post',
  path: '/api/cart/items',
  tags: ['cart'],
  summary: 'Add or replace a cart item (auth required)',
  security: [{ bearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: AddItemBodySchema } } } },
  responses: {
    200: { description: 'Updated cart', content: { 'application/json': { schema: CartSchema } } },
  },
});

export const removeCartItemRoute = createRoute({
  method: 'delete',
  path: '/api/cart/items/{productId}',
  tags: ['cart'],
  summary: 'Remove a cart item (auth required)',
  security: [{ bearerAuth: [] }],
  request: { params: ItemParamSchema },
  responses: {
    200: { description: 'Updated cart', content: { 'application/json': { schema: CartSchema } } },
  },
});
