import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { productKeys } from "@/features/products/query-keys";
import type { ProductListParams } from "@/schemas/product.schema";
import { productsService } from "@/services/products.service";

/**
 * Una página del listado (`GET /products`); la API filtra y pagina. Mientras
 * llega la página nueva se sigue mostrando la anterior.
 */
export function useProducts(params: ProductListParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsService.list(params),
    placeholderData: keepPreviousData,
  });
}

/** Un producto (`GET /products/:id`); 404 si no existe. */
export function useProduct(id: number) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => productsService.getById(id),
  });
}
