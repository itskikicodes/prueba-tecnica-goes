"use client";

import { PackageIcon, SearchXIcon } from "lucide-react";
import { useEffect } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/use-session";
import { NewProductButton } from "@/features/products/components/new-product-button";
import { ProductCardList } from "@/features/products/components/product-card-list";
import { ProductFilters } from "@/features/products/components/product-filters";
import { ProductsSkeleton } from "@/features/products/components/products-skeleton";
import { ProductsTable } from "@/features/products/components/products-table";
import { ReadOnlyNotice } from "@/features/products/components/read-only-notice";
import {
  PRODUCT_LABEL,
  PRODUCTS_PAGE_SIZE_OPTIONS,
} from "@/features/products/constants";
import { useProductFilters } from "@/features/products/hooks/use-product-filters";
import { useProducts } from "@/features/products/hooks/use-products";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ProductsView() {
  const { isAdmin } = useSession();
  const {
    filters,
    page,
    limit,
    hasFilters,
    setSearch,
    setCategory,
    setSubcategory,
    setPage,
    setLimit,
    clearFilters,
  } = useProductFilters();

  // La búsqueda se envía cuando el usuario deja de escribir.
  const q = useDebouncedValue(filters.q, 300);
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } =
    useProducts({
      q,
      category: filters.category,
      subcategory: filters.subcategory,
      page,
      limit,
    });

  // Una página que ya no existe (p. ej. tras filtrar) se lleva a la última.
  const outOfRange =
    data !== undefined && !isPlaceholderData && data.totalPages > 0 && page > data.totalPages;
  useEffect(() => {
    if (outOfRange) setPage(data.totalPages);
  }, [outOfRange, data, setPage]);

  function renderResults() {
    if (isPending || outOfRange) return <ProductsSkeleton />;
    if (isError && !data) {
      return <ErrorState title="No se pudieron cargar los productos" onRetry={() => refetch()} retrying={isFetching} />;
    }
    if (data.total === 0) {
      return hasFilters ? (
        <EmptyState
          icon={SearchXIcon}
          title="Sin resultados"
          description="Ningún producto coincide con la búsqueda o los filtros."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={PackageIcon}
          title="Todavía no hay productos"
          description="Cuando se carguen o registren productos, aparecerán aquí."
        />
      );
    }
    return (
      <>
        <div
          aria-busy={isPlaceholderData}
          className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
        >
          <div className="hidden md:block">
            <ProductsTable products={data.items} isAdmin={isAdmin} />
          </div>
          <div className="md:hidden">
            <ProductCardList products={data.items} />
          </div>
        </div>
        <DataPagination
          page={data.page}
          limit={data.limit}
          total={data.total}
          totalPages={data.totalPages}
          itemCount={data.items.length}
          itemLabel={PRODUCT_LABEL}
          onPageChange={setPage}
          pageSizeOptions={PRODUCTS_PAGE_SIZE_OPTIONS}
          onPageSizeChange={setLimit}
        />
      </>
    );
  }

  return (
    <>
      <AppHeader
        breadcrumb={[{ label: "Catálogo" }, { label: "Productos" }]}
        mobileActions={isAdmin && <NewProductButton compact />}
      />
      <PageContent>
        <div className="hidden md:block">
          <PageHeader
            title="Productos"
            description="Consulta y administra los productos identificados por código UPC."
            actions={isAdmin && <NewProductButton />}
          />
        </div>
        {!isAdmin && <ReadOnlyNotice />}

        <ProductFilters
          filters={filters}
          onSearchChange={setSearch}
          onCategoryChange={setCategory}
          onSubcategoryChange={setSubcategory}
        />
        {data && (
          <span className="-mt-1 text-[13px] text-muted-foreground md:hidden">
            {pluralize(data.total, ...PRODUCT_LABEL)}
          </span>
        )}

        {renderResults()}
      </PageContent>
    </>
  );
}
