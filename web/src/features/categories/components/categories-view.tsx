"use client";

import { LayersIcon } from "lucide-react";

import { AppHeader } from "@/components/layout/app-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { ReadOnlyBadge } from "@/components/shared/read-only-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryList } from "@/features/categories/components/category-list";
import { SubCategoryTable } from "@/features/categories/components/sub-category-table";
import { useCategories } from "@/features/categories/hooks/use-categories";
import { useSelectedCategory } from "@/features/categories/hooks/use-selected-category";

function CategoriesSkeleton() {
  return (
    <div role="status" aria-label="Cargando categorías" className="flex flex-wrap items-start gap-4">
      <div className="flex flex-1 basis-[300px] flex-col gap-2 rounded-[14px] border p-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-13 w-full" />
        ))}
      </div>
      <Skeleton className="h-72 min-w-0 flex-[999_1_460px] rounded-[14px]" />
    </div>
  );
}

export function CategoriesView() {
  const { data: categories, isPending, isError, refetch, isFetching } = useCategories();
  const [selectedParam, setSelected] = useSelectedCategory();

  // Sin categoría válida en la URL se muestra la primera.
  const selected =
    categories?.find((c) => c.code === selectedParam) ?? categories?.[0];

  return (
    <>
      <AppHeader breadcrumb={[{ label: "Catálogo" }, { label: "Categorías" }]} />
      <PageContent className="max-w-[1240px] gap-5">
        <PageHeader
          title="Categorías y subcategorías"
          description="Estructura del catálogo cargada desde el archivo oficial."
          actions={<ReadOnlyBadge />}
        />
        {isPending ? (
          <CategoriesSkeleton />
        ) : isError ? (
          <ErrorState title="No se pudieron cargar las categorías" onRetry={() => refetch()} retrying={isFetching} />
        ) : selected ? (
          <div className="flex flex-wrap items-start gap-4">
            <CategoryList
              categories={categories}
              selected={selected.code}
              onSelect={setSelected}
            />
            <SubCategoryTable category={selected} />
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
