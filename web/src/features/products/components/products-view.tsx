"use client";

import { PackageIcon, SearchXIcon } from "lucide-react";

import { AppHeader } from "@/components/layout/app-header";
import { DataPagination } from "@/components/shared/data-pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/use-session";
import { NewProductButton } from "@/features/products/components/new-product-button";
import { ProductCardList } from "@/features/products/components/product-card-list";
import { ProductFilters } from "@/features/products/components/product-filters";
import { ProductsTable } from "@/features/products/components/products-table";
import { ReadOnlyNotice } from "@/features/products/components/read-only-notice";
import {
  PRODUCT_LABEL,
  PRODUCTS_PAGE_SIZE,
} from "@/features/products/constants";
import { useProductFilters } from "@/features/products/hooks/use-product-filters";
import { useProducts } from "@/features/products/hooks/use-products";
import { filterProducts } from "@/features/products/lib/filter-products";
import { pluralize } from "@/lib/format";
import { paginate } from "@/lib/paginate";

export function ProductsView() {
  const { isAdmin } = useSession();
  const { data: products } = useProducts();
  const {
    filters,
    page,
    hasFilters,
    setSearch,
    setCategory,
    setSubcategory,
    setPage,
    clearFilters,
  } = useProductFilters();

  const filtered = filterProducts(products, filters);
  const result = paginate(filtered, page, PRODUCTS_PAGE_SIZE);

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
        <span className="-mt-1 text-[13px] text-muted-foreground md:hidden">
          {pluralize(result.total, ...PRODUCT_LABEL)}
        </span>

        {result.total === 0 ? (
          products.length === 0 ? (
            <EmptyState
              icon={PackageIcon}
              title="Todavía no hay productos"
              description="Cuando se carguen o registren productos, aparecerán aquí."
            />
          ) : (
            <EmptyState
              icon={SearchXIcon}
              title="Sin resultados"
              description="Ningún producto coincide con la búsqueda o los filtros."
              action={
                hasFilters && (
                  <Button variant="outline" onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                )
              }
            />
          )
        ) : (
          <>
            <div className="hidden md:block">
              <ProductsTable products={result.items} isAdmin={isAdmin} />
            </div>
            <div className="md:hidden">
              <ProductCardList products={result.items} />
            </div>
            <DataPagination
              page={result}
              itemLabel={PRODUCT_LABEL}
              onPageChange={setPage}
            />
          </>
        )}
      </PageContent>
    </>
  );
}
