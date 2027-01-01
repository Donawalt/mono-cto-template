import { useEffect, useState } from 'react';
import { set, unset, type ObjectInputProps } from 'sanity';
import { fetchProductOptions, type ProductOption } from '../../utils/productOptions';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000';

/**
 * Custom input for the generated `productReference` object. Fetches choices
 * from the api app (read-only endpoint) and stores only { _type, productId }.
 */
export default function ProductPickerInput(props: ObjectInputProps) {
  const [options, setOptions] = useState<ProductOption[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProductOptions(API_URL)
      .then((opts) => !cancelled && setOptions(opts))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      cancelled = true;
    };
  }, []);

  const currentId = (props.value as { productId?: string } | undefined)?.productId;

  return (
    <div>
      {error ? (
        <p role="alert">Could not load products: {error}</p>
      ) : (
        <select
          aria-label="Product"
          value={currentId ?? ''}
          onChange={(e) => {
            const productId = e.target.value;
            props.onChange(productId ? set({ _type: 'productReference', productId }, []) : unset([]));
          }}
        >
          <option value="">— select a product —</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
