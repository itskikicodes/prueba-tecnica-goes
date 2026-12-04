import { parseAsInteger, useQueryStates } from "nuqs";

const params = {
  page: parseAsInteger.withDefault(1),
};

/** Estado del listado en la URL: `?page=`. */
export function useProductFilters() {
  const [{ page }, setParams] = useQueryStates(params);
  return {
    page,
    setPage: (next: number) => setParams({ page: next > 1 ? next : null }),
  };
}
