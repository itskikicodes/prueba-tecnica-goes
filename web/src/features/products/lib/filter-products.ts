import { normalizeText } from "@/lib/text";
import type { Product } from "@/schemas/product.schema";

export interface ProductFilters {
  /** Texto a buscar en la descripción. */
  q: string;
  category: string | null;
  subcategory: string | null;
}

export function filterProducts(
  products: readonly Product[],
  { q, category, subcategory }: ProductFilters,
): Product[] {
  const term = normalizeText(q);
  return products.filter(
    (p) =>
      (!category || p.categoryCode === category) &&
      (!subcategory || p.subCategoryCode === subcategory) &&
      (!term || normalizeText(p.upcDescription ?? "").includes(term)),
  );
}
