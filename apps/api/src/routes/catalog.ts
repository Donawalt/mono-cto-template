import { createRoute, z } from '@hono/zod-openapi';

/**
 * Read-only options endpoint consumed by Sanity Studio custom inputs
 * (SCHEMA_BRIDGE.md decision 3). Returns id + label only — never full rows.
 */
export const listCatalogOptionsRoute = createRoute({
  method: 'get',
  path: '/api/catalog/options',
  tags: ['catalog'],
  summary: 'List product options for CMS pickers',
  responses: {
    200: {
      description: 'Product options (id + label only)',
      content: {
        'application/json': {
          schema: z.array(
            z.object({
              id: z.string().uuid(),
              label: z.string().min(1),
            })
          ),
        },
      },
    },
  },
});
