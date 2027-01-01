import { createRoute, z } from '@hono/zod-openapi';

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().length(3),
  stock: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

const IdParamSchema = z.object({ id: z.string().uuid() });

const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().max(100).optional(),
});

const ProductBodySchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).default(''),
  priceCents: z.number().int().positive(),
  currency: z.string().length(3).default('usd'),
  stock: z.number().int().nonnegative().default(0),
});

const ProductPatchSchema = ProductBodySchema.partial();

const ProductListSchema = z.object({
  success: z.literal(true),
  data: z.array(ProductSchema),
  pagination: z.object({ page: z.number(), limit: z.number(), total: z.number(), totalPages: z.number() }),
});

const ProductSuccessSchema = z.object({
  success: z.literal(true),
  data: ProductSchema,
});

export const listProductsRoute = createRoute({
  method: 'get',
  path: '/api/products',
  tags: ['products'],
  summary: 'List products (paginated, optional search)',
  request: { query: PaginationQuerySchema },
  responses: {
    200: { description: 'Paginated products', content: { 'application/json': { schema: ProductListSchema } } },
  },
});

export const getProductRoute = createRoute({
  method: 'get',
  path: '/api/products/{id}',
  tags: ['products'],
  summary: 'Get a product',
  request: { params: IdParamSchema },
  responses: {
    200: { description: 'Product', content: { 'application/json': { schema: ProductSuccessSchema } } },
  },
});

export const createProductRoute = createRoute({
  method: 'post',
  path: '/api/products',
  tags: ['products'],
  summary: 'Create a product (auth required)',
  security: [{ bearerAuth: [] }],
  request: { body: { content: { 'application/json': { schema: ProductBodySchema } } } },
  responses: {
    201: { description: 'Created product', content: { 'application/json': { schema: ProductSuccessSchema } } },
  },
});

export const updateProductRoute = createRoute({
  method: 'patch',
  path: '/api/products/{id}',
  tags: ['products'],
  summary: 'Update a product (auth required)',
  security: [{ bearerAuth: [] }],
  request: {
    params: IdParamSchema,
    body: { content: { 'application/json': { schema: ProductPatchSchema } } },
  },
  responses: {
    200: { description: 'Updated product', content: { 'application/json': { schema: ProductSuccessSchema } } },
  },
});

export const deleteProductRoute = createRoute({
  method: 'delete',
  path: '/api/products/{id}',
  tags: ['products'],
  summary: 'Delete a product (auth required)',
  security: [{ bearerAuth: [] }],
  request: { params: IdParamSchema },
  responses: { 204: { description: 'Deleted' } },
});
