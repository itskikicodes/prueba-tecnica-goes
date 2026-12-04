"use client";

import { FilterSelect } from "@/components/shared/filter-select";
import { SearchInput } from "@/components/shared/search-input";
import { useCategories, useSubCategories } from "@/features/categories/hooks/use-categories";
import type { ProductFilters as Filters } from "@/features/products/hooks/use-product-filters";

interface ProductFiltersProps {
  filters: Filters;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string | null) => void;
  onSubcategoryChange: (value: string | null) => void;
}

export function ProductFilters({
  filters,
  onSearchChange,
  onCategoryChange,
  onSubcategoryChange,
}: ProductFiltersProps) {
  const { data: categories } = useCategories();
  const { data: subcategories } = useSubCategories(filters.category);

  return (
    <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
      <SearchInput
        value={filters.q}
        onChange={onSearchChange}
        placeholder="Buscar por descripción…"
        label="Buscar productos por descripción"
        maxLength={100}
        className="md:w-[360px] md:min-w-[220px]"
      />
      <div className="flex gap-2">
        <FilterSelect
          value={filters.category}
          onChange={onCategoryChange}
          options={categories?.map((c) => c.code) ?? []}
          allLabel="Todas las categorías"
          label="Filtrar por categoría"
          className="flex-1 md:w-[180px] md:flex-none"
        />
        <FilterSelect
          value={filters.subcategory}
          onChange={onSubcategoryChange}
          options={subcategories?.map((s) => s.code) ?? []}
          allLabel="Todas las subcategorías"
          label="Filtrar por subcategoría"
          disabled={!filters.category}
          className="flex-1 md:w-[200px] md:flex-none"
        />
      </div>
    </div>
  );
}
