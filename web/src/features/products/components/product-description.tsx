import { NO_DESCRIPTION } from "@/features/products/constants";
import type { Product } from "@/schemas/product.schema";

/** Descripción del producto, o un texto atenuado si no tiene. */
export function ProductDescription({ product }: { product: Product }) {
  return product.upcDescription ? (
    <>{product.upcDescription}</>
  ) : (
    <span className="text-muted-foreground italic">{NO_DESCRIPTION}</span>
  );
}
