import {
  debounce,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from "nuqs";

import type { ProductFilters } from "@/features/products/lib/filter-products";

const params = {
  q: parseAsString.withDefault(""),
  category: parseAsString,
  subcategory: parseAsString,
  page: parseAsInteger.withDefault(1),
};

/**
 * Estado del listado en la URL: `?q=&category=&subcategory=&page=`.
 * Cambiar un filtro vuelve a la primera página; cambiar la categoría limpia la
 * subcategoría.
 */
export function useProductFilters() {
  const [{ q, category, subcategory, page }, setParams] =
    useQueryStates(params);

  const filters: ProductFilters = { q, category, subcategory };

  return {
    filters,
    page,
    hasFilters: Boolean(q || category || subcategory),
    setSearch: (value: string) =>
      setParams(
        { q: value || null, page: null },
        // El texto se ve al instante; la URL se actualiza al dejar de escribir.
        { limitUrlUpdates: value ? debounce(300) : undefined },
      ),
    setCategory: (value: string | null) =>
      setParams({ category: value, subcategory: null, page: null }),
    setSubcategory: (value: string | null) =>
      setParams({ subcategory: value, page: null }),
    setPage: (next: number) => setParams({ page: next > 1 ? next : null }),
    clearFilters: () =>
      setParams({ q: null, category: null, subcategory: null, page: null }),
  };
}
