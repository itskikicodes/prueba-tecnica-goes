"use client";

import { notFound } from "next/navigation";

import { AppHeader } from "@/components/layout/app-header";
import { PageContent } from "@/components/shared/page-content";
import { PageHeader } from "@/components/shared/page-header";
import { AdminOnly } from "@/features/auth/components/admin-only";
import { ProductForm } from "@/features/products/components/product-form";
import { useProduct } from "@/features/products/hooks/use-products";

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
  const { data: product } = useProduct(id);
  if (!product) notFound();
  return (
    <FormLayout title="Editar producto">
      <ProductForm product={product} />
    </FormLayout>
  );
}
