import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailView } from "@/features/products/components/product-detail-view";
import { parseProductId } from "@/features/products/lib/parse-product-id";

export const metadata: Metadata = { title: "Detalle de producto" };

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[id]">) {
  const id = parseProductId((await params).id);
  if (id === null) notFound();
  return <ProductDetailView id={id} />;
}
