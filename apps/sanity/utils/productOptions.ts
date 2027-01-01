import { z } from 'zod';

/**
 * Fetches product choices for the ProductPicker input from the api app's
 * read-only endpoint (SCHEMA_BRIDGE.md decision 3: Studio never talks to the
 * database directly). Only the product id is stored in the Sanity document.
 */

export const productOptionSchema = z.object({
  id: z.string().uuid(),
  label: z.string().min(1),
});
export type ProductOption = z.infer<typeof productOptionSchema>;

export const productOptionsResponseSchema = z.array(productOptionSchema);

export async function fetchProductOptions(
  baseUrl: string,
  fetchImpl: typeof fetch = fetch
): Promise<ProductOption[]> {
  const res = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/api/catalog/options`);
  if (!res.ok) {
    throw new Error(`Failed to load product options: ${res.status}`);
  }
  return productOptionsResponseSchema.parse(await res.json());
}
