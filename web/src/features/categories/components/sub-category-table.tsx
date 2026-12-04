import Link from "next/link";

import { CodeBadge } from "@/components/shared/code-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProductCounts } from "@/features/products/lib/count-products";
import { formatCount, pluralize } from "@/lib/format";
import type { SubCategory } from "@/schemas/category.schema";

interface SubCategoryTableProps {
  categoryCode: string;
  subcategories: readonly SubCategory[];
  productCounts: ProductCounts;
  totalProducts: number;
}

export function SubCategoryTable({
  categoryCode,
  subcategories,
  productCounts,
  totalProducts,
}: SubCategoryTableProps) {
  return (
    <section
      aria-label="Subcategorías"
      className="flex min-w-0 flex-[999_1_460px] flex-col gap-4 rounded-[14px] border pt-6 pb-2 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-base leading-none font-semibold">
            Subcategorías de {categoryCode}
          </h2>
          <p className="text-sm text-muted-foreground">
            {pluralize(subcategories.length, "subcategoría", "subcategorías")} ·{" "}
            {pluralize(totalProducts, "producto", "productos")}
          </p>
        </div>
        <Button asChild variant="outline" className="h-8 px-3">
          <Link href={`/products?category=${categoryCode}`}>Ver productos</Link>
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-10 px-6 font-medium text-muted-foreground">Código</TableHead>
            <TableHead className="h-10 px-6 font-medium text-muted-foreground">Categoría</TableHead>
            <TableHead className="h-10 px-6 text-right font-medium text-muted-foreground">
              Productos
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subcategories.map((sub) => (
            <TableRow key={sub.code}>
              <TableCell className="px-6 py-3">
                <CodeBadge>{sub.code}</CodeBadge>
              </TableCell>
              <TableCell className="px-6 py-3 text-muted-foreground">
                {sub.categoryCode}
              </TableCell>
              <TableCell className="px-6 py-3 text-right tabular-nums">
                {formatCount(productCounts.get(sub.code) ?? 0)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
