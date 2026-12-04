import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import { CodeBadge } from "@/components/shared/code-badge";
import { ProductDescription } from "@/features/products/components/product-description";
import { formatUtcDate } from "@/lib/format";
import type { Product } from "@/schemas/product.schema";

/** Listado de productos en tarjetas, para mobile. */
export function ProductCardList({ products }: { products: Product[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {products.map((product) => (
        <li key={product.id}>
          <Link
            href={`/products/${product.id}`}
            className="flex flex-col gap-2 rounded-xl border px-4 py-3.5 text-foreground shadow-xs transition-colors hover:bg-muted/50"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-[15px] font-medium">
                <ProductDescription product={product} />
              </span>
              <ChevronRightIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            </div>
            <span className="font-mono text-[13px] text-neutral-700">
              {product.upcCode}
            </span>
            <div className="flex items-center gap-1.5">
              <CodeBadge>{product.categoryCode}</CodeBadge>
              <CodeBadge variant="outline">{product.subCategoryCode}</CodeBadge>
              <span className="ml-auto text-xs text-muted-foreground">
                Mod. {formatUtcDate(product.updatedDate)}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
