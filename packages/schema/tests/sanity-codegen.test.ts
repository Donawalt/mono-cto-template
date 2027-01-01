import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { emitSanityType, emitSanityIndex, type SanityTypeMeta } from '../src/codegen/sanity';
import { productTeaserSchema } from '../../types/src/sanity/content';

const sample: SanityTypeMeta = {
  name: 'sample',
  title: 'Sample',
  type: 'document',
  schema: z.object({
    title: z.string().min(1).max(200),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    priceCents: z.number().int().nonnegative(),
    publishedAt: z.iso.datetime().optional(),
    kind: z.enum(['a', 'b']),
    active: z.boolean(),
  }),
};

describe('emitSanityType', () => {
  it('maps zod primitives to sanity field types and validation rules', () => {
    const out = emitSanityType(sample);
    expect(out).toContain(`name: 'sample'`);
    expect(out).toContain(`type: 'document'`);
    expect(out).toContain(`name: 'title'`);
    expect(out).toContain(`type: 'string'`);
    expect(out).toContain('.required().min(1).max(200)');
    expect(out).toContain('.regex(/^[a-z0-9-]+$/)');
    expect(out).toContain(`type: 'number'`);
    expect(out).toContain('.min(0)');
    expect(out).toContain(`type: 'datetime'`);
    expect(out).not.toContain('.optional()');
    expect(out).toContain(`options: { list: ['a', 'b'] }`);
    expect(out).toContain(`type: 'boolean'`);
  });

  it('emits a custom input component import when fieldMeta declares one', () => {
    const out = emitSanityType({
      name: 'productTeaser',
      type: 'document',
      schema: productTeaserSchema,
      fieldMeta: { product: { inputComponent: '../../src/components/ProductPickerInput' } },
    });
    expect(out).toContain(`import ProductPickerInput from '../../src/components/ProductPickerInput';`);
    expect(out).toContain('components: { input: ProductPickerInput }');
    expect(out).toContain('.regex(');
  });

  it('throws on unsupported zod types instead of silently dropping them', () => {
    expect(() =>
      emitSanityType({
        name: 'bad',
        type: 'object',
        schema: z.object({ data: z.unknown() }),
      })
    ).toThrow(/unsupported zod type/);
  });
});

describe('emitSanityIndex', () => {
  it('emits an index that imports every generated type', () => {
    const out = emitSanityIndex([sample, { ...sample, name: 'other' }]);
    expect(out).toContain(`import sample from './sample';`);
    expect(out).toContain(`import other from './other';`);
    expect(out).toContain('export const generatedSchemaTypes = [sample, other];');
  });
});
