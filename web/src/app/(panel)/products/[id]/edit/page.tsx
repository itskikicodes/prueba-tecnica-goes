import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditProductPage } from "@/features/products/components/product-form-page";
import { parseProductId } from "@/features/products/lib/parse-product-id";

export const metadata: Metadata = { title: "Editar producto" };

export default async function Page({ params }: PageProps<"/products/[id]/edit">) {
  const id = parseProductId((await params).id);
  if (id === null) notFound();
  return <EditProductPage id={id} />;
}
