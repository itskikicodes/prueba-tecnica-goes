import { SAMPLE_PRODUCTS } from "@/features/products/sample-products";
import type { Category, SubCategory } from "@/schemas/category.schema";

/**
 * Datos de ejemplo para F1, con la forma de `GET /categories` y
 * `GET /categories/:categoryCode/subcategories`. Se reemplazan por la API en F2.
 */
export const SAMPLE_CATEGORIES: readonly Category[] = [
  ...new Set(SAMPLE_PRODUCTS.map((p) => p.categoryCode)),
]
  .sort()
  .map((code) => ({ code }));

export const SAMPLE_SUBCATEGORIES: readonly SubCategory[] = [
  ...new Map(
    SAMPLE_PRODUCTS.map((p) => [
      p.subCategoryCode,
      { code: p.subCategoryCode, categoryCode: p.categoryCode },
    ]),
  ).values(),
].sort((a, b) => a.code.localeCompare(b.code));
