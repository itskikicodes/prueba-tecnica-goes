import { useQuery } from "@tanstack/react-query";

import { categoryKeys } from "@/features/categories/query-keys";
import { categoriesService } from "@/services/categories.service";

/** Categorías con sus conteos (`GET /categories`). */
export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: categoriesService.list,
    // La estructura del catálogo cambia poco; los conteos se refrescan al
    // crear o eliminar productos (F3).
    staleTime: 5 * 60_000,
  });
}

/** Subcategorías de una categoría; no consulta si no hay categoría. */
export function useSubCategories(categoryCode: string | null) {
  return useQuery({
    queryKey: categoryKeys.subcategories(categoryCode ?? ""),
    queryFn: () => categoriesService.listSubCategories(categoryCode ?? ""),
    enabled: Boolean(categoryCode),
    staleTime: 5 * 60_000,
  });
}
