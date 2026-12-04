import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { productKeys } from "@/features/products/query-keys";
import { SAMPLE_PRODUCTS } from "@/features/products/sample-products";
import type { Product, ProductListParams } from "@/schemas/product.schema";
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

/** F1: datos de ejemplo; en F2, `GET /products/:id`. */
export function useProduct(id: number): { data: Product | undefined } {
  return { data: SAMPLE_PRODUCTS.find((p) => p.id === id) };
}
