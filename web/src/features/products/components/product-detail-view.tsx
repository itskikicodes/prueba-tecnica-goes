"use client";

import { ChevronRightIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { useState } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { CodeBadge } from "@/components/shared/code-badge";
import { DetailList } from "@/components/shared/detail-list";
import { ErrorState } from "@/components/shared/error-state";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/use-session";
import { DeleteProductDialog } from "@/features/products/components/delete-product-dialog";
import { ProductDescription } from "@/features/products/components/product-description";
import { ProductDetailSkeleton } from "@/features/products/components/product-detail-skeleton";
import { NO_DESCRIPTION } from "@/features/products/constants";
import { useProduct } from "@/features/products/hooks/use-products";
import { auditEntries } from "@/features/products/lib/audit-entries";
import { ApiError } from "@/services/api-client";

export function ProductDetailView({ id }: { id: number }) {
  const router = useRouter();
  const { isAdmin } = useSession();
  const { data: product, error, isPending, isFetching, refetch } = useProduct(id);
  const [deleting, setDeleting] = useState(false);

  if (ApiError.isNotFound(error)) notFound();
  if (!product) {
    return (
      <>
        <AppHeader breadcrumb={[{ label: "Productos", href: "/products" }, { label: "Detalle" }]} />
        <PageContent className="max-w-[1120px]">
          {isPending ? (
            <ProductDetailSkeleton />
          ) : (
            <ErrorState title="No se pudo cargar el producto" onRetry={() => refetch()} retrying={isFetching} />
          )}
        </PageContent>
      </>
    );
  }

  const title = product.upcDescription ?? NO_DESCRIPTION;
  const description = <ProductDescription product={product} />;

  return (
    <>
      <AppHeader
        breadcrumb={[{ label: "Productos", href: "/products" }, { label: title }]}
      />
      <PageContent className="max-w-[1120px] gap-5">
        <PageHeader
          title={description}
          description={
            <span className="mt-1 flex flex-wrap items-center gap-2">
              <CodeBadge variant="outline" mono>
                UPC {product.upcCode}
              </CodeBadge>
              <CodeBadge variant="solid">{product.categoryCode}</CodeBadge>
              <CodeBadge>{product.subCategoryCode}</CodeBadge>
            </span>
          }
          actions={
            isAdmin && (
              <>
                <Button asChild variant="outline">
                  <Link href={`/products/${product.id}/edit`}>
                    <PencilIcon />
                    Editar
                  </Link>
                </Button>
                <Button variant="destructive" onClick={() => setDeleting(true)}>
                  <Trash2Icon />
                  Eliminar
                </Button>
              </>
            )
          }
        />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
          <SectionCard
            title="Información general"
            description="Datos del producto y su clasificación."
          >
            <DetailList
              items={[
                { label: "Descripción", value: description },
                { label: "Código UPC", value: product.upcCode, mono: true },
                { label: "Categoría", value: product.categoryCode },
                { label: "Subcategoría", value: product.subCategoryCode },
                {
                  label: "ID de origen (CSV)",
                  value: product.sourceId ?? (
                    <span className="font-normal text-muted-foreground">
                      Creado en la aplicación
                    </span>
                  ),
                },
              ]}
            />
          </SectionCard>
          <SectionCard title="Auditoría" description="Fechas en UTC (ISO 8601).">
            <DetailList items={auditEntries(product)} />
          </SectionCard>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 rounded-[10px] border px-4 py-3 text-sm">
          <span className="text-muted-foreground">Clasificación</span>
          <span className="font-medium">{product.categoryCode}</span>
          <ChevronRightIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span className="font-medium">{product.subCategoryCode}</span>
          <ChevronRightIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>{description}</span>
          <Link
            href={`/categories?category=${product.categoryCode}`}
            className="ml-auto font-medium text-primary underline-offset-4 hover:underline"
          >
            Ver subcategorías de {product.categoryCode}
          </Link>
        </div>
      </PageContent>
      {isAdmin && (
        <DeleteProductDialog
          product={product}
          open={deleting}
          onOpenChange={setDeleting}
          onDeleted={() => router.push("/products")}
        />
      )}
    </>
  );
}
