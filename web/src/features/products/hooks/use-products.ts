import { SAMPLE_PRODUCTS } from "@/features/products/sample-products";
import type { Product } from "@/schemas/product.schema";

/**
 * Listado completo de productos. La búsqueda, los filtros y la paginación se
 * hacen en el Front. F1: datos de ejemplo; en F2, `GET /products`.
 */
export function useProducts(): { data: readonly Product[] } {
  return { data: SAMPLE_PRODUCTS };
}

/** F1: datos de ejemplo; en F2, `GET /products/:id`. */
export function useProduct(id: number): { data: Product | undefined } {
  return { data: SAMPLE_PRODUCTS.find((p) => p.id === id) };
}
