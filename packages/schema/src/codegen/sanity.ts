import { z } from 'zod';

/**
 * Zod -> Sanity schemaTypes codegen (see SCHEMA_BRIDGE.md).
 * Emits defineType/defineField files from Zod schemas so Zod stays the single
 * source of truth for types shared between Sanity and the database/API.
 * Unsupported Zod features throw at codegen time — no silent drops.
 */

export interface SanityFieldMeta {
  name: string;
  title?: string;
  /** Import path of a custom input component, relative to the generated file. */
  inputComponent?: string;
}

export interface SanityTypeMeta {
  /** Sanity type name, e.g. 'productTeaser'. */
  name: string;
  title?: string;
  type: 'document' | 'object';
  schema: z.ZodObject;
  fieldMeta?: Record<string, Omit<SanityFieldMeta, 'name'>>;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyDef = any;

function defOf(schema: z.ZodType): AnyDef {
  return (schema as any)._zod.def;
}

function checkDef(c: AnyDef): AnyDef {
  return c?._zod?.def ?? c?.def ?? c ?? {};
}

function unwrap(schema: z.ZodType): { inner: z.ZodType; optional: boolean; def: AnyDef } {
  const def = defOf(schema);
  if (def.type === 'optional' && def.innerType) {
    return { inner: def.innerType, optional: true, def: defOf(def.innerType) };
  }
  return { inner: schema, optional: false, def };
}

function q(s: string): string {
  return `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function titleOf(name: string): string {
  return name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

const UUID_REGEX = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i';

function formatRule(format: string | undefined): string | null {
  if (format === 'uuid') return `.regex(${UUID_REGEX})`;
  if (format === 'email') return '.email()';
  if (format === 'url') return '.uri()';
  return null;
}

function validationFor(def: AnyDef): string[] {
  const rules: string[] = [];
  const topFormat = formatRule(def.format);
  if (topFormat) rules.push(topFormat);
  for (const c of def.checks ?? []) {
    const cd = checkDef(c);
    switch (cd.check) {
      case 'min_length':
        rules.push(`.min(${String(cd.minimum)})`);
        break;
      case 'max_length':
        rules.push(`.max(${String(cd.maximum)})`);
        break;
      case 'string_format':
        if (cd.format === 'regex') rules.push(`.regex(${String(cd.pattern)})`);
        else {
          const f = formatRule(cd.format);
          if (f) rules.push(f);
        }
        break;
      case 'greater_than':
        rules.push(cd.inclusive ? `.min(${String(cd.value)})` : `.greaterThan(${String(cd.value)})`);
        break;
      case 'less_than':
        rules.push(cd.inclusive ? `.max(${String(cd.value)})` : `.lessThan(${String(cd.value)})`);
        break;
      case 'number_format':
        if (cd.format === 'safeint') rules.push('.int()');
        break;
    }
  }
  return rules;
}

function fieldFor(name: string, schema: z.ZodType, meta?: Omit<SanityFieldMeta, 'name'>): string {
  const { optional, def } = unwrap(schema);
  const title = meta?.title ?? titleOf(name);
  const lines: string[] = ['    defineField({', `      name: ${q(name)},`, `      title: ${q(title)},`];

  switch (def.type) {
    case 'string': {
      lines.push(`      type: ${q(def.format === 'datetime' ? 'datetime' : 'string')},`);
      break;
    }
    case 'number':
      lines.push(`      type: 'number',`);
      break;
    case 'boolean':
      lines.push(`      type: 'boolean',`);
      break;
    case 'enum': {
      const values = Object.values(def.entries ?? {});
      lines.push(`      type: 'string',`, `      options: { list: [${values.map((v) => q(String(v))).join(', ')}] },`);
      break;
    }
    case 'literal': {
      const value = String((def.values ?? [])[0]);
      lines.push(`      type: 'string',`, `      options: { list: [${q(value)}] },`);
      break;
    }
    case 'array': {
      const elementDef = defOf(def.element);
      if (elementDef.type !== 'object' && elementDef.type !== 'string') {
        throw new Error(`sanity codegen: array of '${String(elementDef.type)}' not supported for field '${name}'`);
      }
      lines.push(`      type: 'array',`, `      of: [{ type: ${q(elementDef.type === 'object' ? 'object' : 'string')} }],`);
      break;
    }
    case 'object': {
      const shape = def.shape ?? {};
      const nested = Object.entries(shape)
        .map(([childName, childSchema]) =>
          fieldFor(childName, childSchema as z.ZodType, undefined).replace(/^ {4}/gm, '        ')
        )
        .join('\n');
      lines.push(`      type: 'object',`, `      fields: [`, nested, `      ],`);
      break;
    }
    default:
      throw new Error(`sanity codegen: unsupported zod type '${String(def.type)}' for field '${name}'`);
  }

  const rules = validationFor(def);
  if (!optional) rules.unshift('.required()');
  if (rules.length > 0) {
    lines.push(`      validation: (Rule) => Rule${rules.join('')},`);
  }
  if (meta?.inputComponent) {
    lines.push(`      components: { input: ${importNameOf(meta.inputComponent)} },`);
  }
  lines.push('    }),');
  return lines.join('\n');
}

function importNameOf(path: string): string {
  return path.split('/').pop()!.replace(/\.tsx?$/, '');
}

export function emitSanityType(meta: SanityTypeMeta): string {
  const shape = defOf(meta.schema).shape as Record<string, z.ZodType>;
  const reserved = new Set(['_id', '_type', '_createdAt', '_updatedAt', '_rev']);
  const fieldLines = Object.entries(shape)
    .filter(([name]) => !(meta.type === 'document' && reserved.has(name)))
    .map(([name, schema]) => fieldFor(name, schema, meta.fieldMeta?.[name]));
  const inputImports = Object.values(meta.fieldMeta ?? {})
    .filter((f) => f.inputComponent)
    .map((f) => `import ${importNameOf(f.inputComponent!)} from '${f.inputComponent!.replace(/\.tsx?$/, '')}';`);

  return [
    '// GENERATED by `pnpm sanity:generate` — do not edit by hand. Source: @myapp/types/sanity/content',
    `import { defineField, defineType } from 'sanity';`,
    ...inputImports,
    '',
    'export default defineType({',
    `  name: ${q(meta.name)},`,
    `  title: ${q(meta.title ?? titleOf(meta.name))},`,
    `  type: ${q(meta.type)},`,
    '  fields: [',
    ...fieldLines,
    '  ],',
    '});',
    '',
  ].join('\n');
}

export function emitSanityIndex(metas: SanityTypeMeta[]): string {
  const names = metas.map((m) => m.name);
  return [
    '// GENERATED by `pnpm sanity:generate` — do not edit by hand.',
    ...names.map((n) => `import ${n} from './${n}';`),
    '',
    `export const generatedSchemaTypes = [${names.join(', ')}];`,
    '',
  ].join('\n');
}
