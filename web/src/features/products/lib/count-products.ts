import type { Product } from "@/schemas/product.schema";

/** Productos por código, contados en el Front a partir del listado. */
export type ProductCounts = ReadonlyMap<string, number>;

function countBy(
  products: readonly Product[],
  key: (p: Product) => string,
): ProductCounts {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(key(p), (counts.get(key(p)) ?? 0) + 1);
  return counts;
}

export function countByCategory(products: readonly Product[]): ProductCounts {
  return countBy(products, (p) => p.categoryCode);
}

export function countBySubCategory(
  products: readonly Product[],
): ProductCounts {
  return countBy(products, (p) => p.subCategoryCode);
}
