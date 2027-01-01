import { productTeaserSchema } from '../../types/src/sanity/content';
import type { SanityTypeMeta } from './codegen/sanity';

/**
 * Registry of Zod-first content types that get Sanity schemaTypes generated.
 * Sources live in @myapp/types (single source of truth); this only maps them
 * to Sanity metadata. Paths in inputComponent are relative to the generated file.
 */
export const sanityTypeRegistry: SanityTypeMeta[] = [
  {
    name: 'productTeaser',
    title: 'Product Teaser',
    type: 'document',
    schema: productTeaserSchema,
    fieldMeta: {
      product: { inputComponent: '../../src/components/ProductPickerInput' },
    },
  },
];
