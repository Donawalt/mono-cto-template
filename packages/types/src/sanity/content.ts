import { z } from 'zod';

/**
 * Zod-first content schemas: shared types that reference database rows.
 * The Sanity schemaTypes for these are GENERATED (pnpm sanity:generate),
 * never hand-written — see packages/schema/src/codegen/sanity.ts.
 */

export const productReferenceSchema = z.object({
  _type: z.literal('productReference'),
  productId: z.string().uuid(),
});
export type ProductReference = z.infer<typeof productReferenceSchema>;

export const productTeaserSchema = z.object({
  _id: z.string(),
  _type: z.literal('productTeaser'),
  _createdAt: z.iso.datetime(),
  _updatedAt: z.iso.datetime(),
  title: z.string().min(1).max(200),
  product: productReferenceSchema,
  blurb: z.string().max(500).optional(),
});
export type ProductTeaser = z.infer<typeof productTeaserSchema>;
