import { parseAsString, useQueryState } from "nuqs";

/** Categoría elegida en la pantalla de categorías: `?category=`. */
export function useSelectedCategory() {
  return useQueryState("category", parseAsString);
}
