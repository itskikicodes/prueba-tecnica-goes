"use client";

import { notFound } from "next/navigation";

import { AppHeader } from "@/components/layout/app-header";
import { ErrorState } from "@/components/shared/error-state";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminOnly } from "@/features/auth/components/admin-only";
import { ProductForm } from "@/features/products/components/product-form";
import { useProduct } from "@/features/products/hooks/use-products";
import { ApiError } from "@/services/api-client";

function FormLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <AppHeader breadcrumb={[{ label: "Productos", href: "/products" }, { label: title }]} />
      <AdminOnly>
        <PageContent className="max-w-[820px] gap-5">
          <PageHeader
            title={title}
            description="Los campos marcados con * son obligatorios."
          />
          {children}
        </PageContent>
      </AdminOnly>
    </>
  );
}

export function NewProductPage() {
  return (
    <FormLayout title="Nuevo producto">
      <ProductForm />
    </FormLayout>
  );
}

export function EditProductPage({ id }: { id: number }) {
  const { data: product, error, isPending, isFetching, refetch } = useProduct(id);
  if (ApiError.isNotFound(error)) notFound();
  return (
    <FormLayout title="Editar producto">
      {product ? (
        <ProductForm product={product} />
      ) : isPending ? (
        <div role="status" aria-label="Cargando producto" className="flex flex-col gap-4">
          <Skeleton className="h-56 rounded-[14px]" />
          <Skeleton className="h-44 rounded-[14px]" />
        </div>
      ) : (
        <ErrorState title="No se pudo cargar el producto" onRetry={() => refetch()} retrying={isFetching} />
      )}
    </FormLayout>
  );
}
