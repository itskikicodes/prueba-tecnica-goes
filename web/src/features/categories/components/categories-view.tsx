"use client";

import { LayersIcon } from "lucide-react";

import { AppHeader } from "@/components/layout/app-header";
import { EmptyState } from "@/components/shared/empty-state";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { ReadOnlyBadge } from "@/components/shared/read-only-badge";
import { CategoryList } from "@/features/categories/components/category-list";
import { SubCategoryTable } from "@/features/categories/components/sub-category-table";
import {
  useCategories,
  useSubCategories,
  useSubCategoriesByCategory,
} from "@/features/categories/hooks/use-categories";
import { useSelectedCategory } from "@/features/categories/hooks/use-selected-category";
import { useProducts } from "@/features/products/hooks/use-products";
import {
  countByCategory,
  countBySubCategory,
} from "@/features/products/lib/count-products";

export function CategoriesView() {
  const { data: categories } = useCategories();
  const { data: subsByCategory } = useSubCategoriesByCategory();
  const { data: products } = useProducts();
  const [selectedParam, setSelected] = useSelectedCategory();

  // Sin categoría válida en la URL se muestra la primera.
  const selected =
    categories.find((c) => c.code === selectedParam)?.code ?? categories[0]?.code;
  const { data: subcategories } = useSubCategories(selected ?? null);

  const byCategory = countByCategory(products);
  const bySubCategory = countBySubCategory(products);

  return (
    <>
      <AppHeader breadcrumb={[{ label: "Catálogo" }, { label: "Categorías" }]} />
      <PageContent className="max-w-[1240px] gap-5">
        <PageHeader
          title="Categorías y subcategorías"
          description="Estructura del catálogo cargada desde el archivo oficial."
          actions={<ReadOnlyBadge />}
        />
        {selected ? (
          <div className="flex flex-wrap items-start gap-4">
            <CategoryList
              categories={categories.map(({ code }) => ({
                code,
                subCategoryCount: subsByCategory.get(code)?.length ?? 0,
                productCount: byCategory.get(code) ?? 0,
              }))}
              selected={selected}
              onSelect={setSelected}
            />
            <SubCategoryTable
              categoryCode={selected}
              subcategories={subcategories}
              productCounts={bySubCategory}
              totalProducts={byCategory.get(selected) ?? 0}
            />
          </div>
        ) : (
          <EmptyState
            icon={LayersIcon}
            title="Todavía no hay categorías"
            description="Se crean al cargar el catálogo con pnpm load."
          />
        )}
      </PageContent>
    </>
  );
}
