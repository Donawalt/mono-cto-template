/**
 * Minimal structural port for id resolution. `DbRepository` from
 * @myapp/types/ports satisfies this interface, so packages/lib stays
 * dependency-free (universal utilities).
 */
export interface RefResolver {
  findById<T>(table: string, id: string): Promise<T | undefined>;
}

export interface ResolvedRef<Doc, Ref> {
  doc: Doc;
  ref: Ref | undefined;
}

/**
 * Query-time composition helper (SCHEMA_BRIDGE.md decision 4): reads a foreign
 * id stored on a content document and resolves it against the database through
 * a repository port. Pure and unit-testable with a fake repository.
 */
export async function resolveRef<Doc extends object, Ref, Field extends keyof Doc & string>(
  doc: Doc,
  field: Field,
  table: string,
  repo: RefResolver
): Promise<ResolvedRef<Doc, Ref>> {
  const id = doc[field];
  const ref = typeof id === 'string' && id.length > 0 ? await repo.findById<Ref>(table, id) : undefined;
  return { doc, ref };
}
