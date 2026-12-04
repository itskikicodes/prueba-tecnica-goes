import { useQuery } from "@tanstack/react-query";

import { productKeys } from "@/features/products/query-keys";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { UPC_CODE_PATTERN, type ProductListParams } from "@/schemas/product.schema";
import { productsService } from "@/services/products.service";

/**
 * Si el UPC ya lo usa otro producto, con `GET /products?upc=` (solo ese
 * código, no el catálogo). Consulta cuando el código tiene 12 dígitos y se
 * deja de escribir. `exceptId`: al editar, el propio producto no cuenta.
 * Va bajo la clave de los listados para que crear o eliminar la invalide.
 */
export function useUpcAvailability(upc: string, exceptId?: number) {
  const debounced = useDebouncedValue(upc, 300);
  const params: ProductListParams = { upc: debounced, limit: 1 };
  const enabled = UPC_CODE_PATTERN.test(debounced);

  const { data, isFetching, refetch } = useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsService.list(params),
    enabled,
  });

  const existing = data?.items[0];
  // Mientras el valor no se asienta, la respuesta es de otro código.
  const settled = enabled && debounced === upc;
  return {
    duplicate: settled && existing && existing.id !== exceptId ? existing : undefined,
    checking: UPC_CODE_PATTERN.test(upc) && (!settled || isFetching),
    recheck: refetch,
  };
}
