import {
  SAMPLE_CATEGORIES,
  SAMPLE_SUBCATEGORIES,
} from "@/features/categories/sample-categories";
import type { Category, SubCategory } from "@/schemas/category.schema";

/** F1: datos de ejemplo; en F2, `GET /categories`. */
export function useCategories(): { data: readonly Category[] } {
  return { data: SAMPLE_CATEGORIES };
}

/**
 * Subcategorías de una categoría; vacío si no hay categoría.
 * F1: datos de ejemplo; en F2, `GET /categories/:categoryCode/subcategories`.
 */
export function useSubCategories(categoryCode: string | null): {
  data: readonly SubCategory[];
} {
  return {
    data: categoryCode
      ? SAMPLE_SUBCATEGORIES.filter((s) => s.categoryCode === categoryCode)
      : [],
  };
}
