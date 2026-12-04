import type { Metadata } from "next";

import { NewProductPage } from "@/features/products/components/product-form-page";

export const metadata: Metadata = { title: "Nuevo producto" };

export default function Page() {
  return <NewProductPage />;
}
