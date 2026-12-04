import {
  debounce,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from "nuqs";

import {
  PRODUCTS_PAGE_SIZE,
  PRODUCTS_PAGE_SIZE_OPTIONS,
} from "@/features/products/constants";

/** Máximo que acepta la API para `page`. */
const MAX_PAGE = 100_000;

const params = {
  q: parseAsString.withDefault(""),
  category: parseAsString,
  subcategory: parseAsString,
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(PRODUCTS_PAGE_SIZE),
};

const ALLOWED_LIMITS: readonly number[] = PRODUCTS_PAGE_SIZE_OPTIONS.map(
  (option) => option.value,
);

export interface ProductFilters {
  /** Texto a buscar en la descripción. */
  q: string;
  category: string | null;
  subcategory: string | null;
}

/**
 * Estado del listado en la URL: `?q=&category=&subcategory=&page=&limit=`. Se envía
 * tal cual a la API. Cambiar un filtro vuelve a la primera página; cambiar la
 * categoría limpia la subcategoría.
 */
export function useProductFilters() {
  const [{ q, category, subcategory, page, limit }, setParams] =
    useQueryStates(params);

  const filters: ProductFilters = { q, category, subcategory };
  // Una página inválida en la URL (0, negativa, enorme) daría 400 en la API.
  const safePage = page >= 1 && page <= MAX_PAGE ? page : 1;
  // Solo los tamaños del selector; cualquier otro valor vuelve al de defecto.
  const safeLimit = ALLOWED_LIMITS.includes(limit) ? limit : PRODUCTS_PAGE_SIZE;

  return {
    filters,
    page: safePage,
    limit: safeLimit,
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
    // Cambiar el tamaño vuelve a la primera página.
    setLimit: (next: number) =>
      setParams({
        limit: next === PRODUCTS_PAGE_SIZE ? null : next,
        page: null,
      }),
    clearFilters: () =>
      setParams({ q: null, category: null, subcategory: null, page: null }),
  };
}
