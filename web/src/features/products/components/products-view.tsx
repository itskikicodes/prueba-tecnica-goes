"use client";

import { AppHeader } from "@/components/layout/app-header";
import { DataPagination } from "@/components/shared/data-pagination";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { useSession } from "@/features/auth/hooks/use-session";
import { NewProductButton } from "@/features/products/components/new-product-button";
import { ProductCardList } from "@/features/products/components/product-card-list";
import { ProductsTable } from "@/features/products/components/products-table";
import { ReadOnlyNotice } from "@/features/products/components/read-only-notice";
import { PRODUCTS_PAGE_SIZE } from "@/features/products/constants";
import { useProductFilters } from "@/features/products/hooks/use-product-filters";
import { useProducts } from "@/features/products/hooks/use-products";
import { paginate } from "@/lib/paginate";

export function ProductsView() {
  const { isAdmin } = useSession();
  const { data: products } = useProducts();
  const { page, setPage } = useProductFilters();

  const result = paginate(products, page, PRODUCTS_PAGE_SIZE);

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

        <div className="hidden md:block">
          <ProductsTable products={result.items} isAdmin={isAdmin} />
        </div>
        <div className="md:hidden">
          <ProductCardList products={result.items} />
        </div>

        <DataPagination page={result} itemLabel="productos" onPageChange={setPage} />
      </PageContent>
    </>
  );
}
