import { SAMPLE_PRODUCTS } from "@/features/products/sample-products";
import type { Category, SubCategory } from "@/schemas/category.schema";

/**
 * Datos de ejemplo para F1, con la forma de `GET /categories` y
 * `GET /categories/:categoryCode/subcategories`. Se reemplazan por la API en F2.
 */
export const SAMPLE_SUBCATEGORIES: readonly SubCategory[] = [
  ...new Set(SAMPLE_PRODUCTS.map((p) => p.subCategoryCode)),
]
  .sort()
  .map((code) => ({
    code,
    categoryCode: code.split("-")[0],
    productCount: SAMPLE_PRODUCTS.filter((p) => p.subCategoryCode === code).length,
  }));

export const SAMPLE_CATEGORIES: readonly Category[] = [
  ...new Set(SAMPLE_PRODUCTS.map((p) => p.categoryCode)),
]
  .sort()
  .map((code) => ({
    code,
    subCategoryCount: SAMPLE_SUBCATEGORIES.filter((s) => s.categoryCode === code).length,
    productCount: SAMPLE_PRODUCTS.filter((p) => p.categoryCode === code).length,
  }));
