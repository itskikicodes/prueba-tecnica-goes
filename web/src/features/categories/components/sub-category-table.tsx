"use client";

import Link from "next/link";

import { CodeBadge } from "@/components/shared/code-badge";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSubCategories } from "@/features/categories/hooks/use-categories";
import { formatCount, pluralize } from "@/lib/format";
import type { Category } from "@/schemas/category.schema";

/** Subcategorías de la categoría elegida, con sus productos. */
export function SubCategoryTable({ category }: { category: Category }) {
  const { data: subcategories, isPending, isError, refetch, isFetching } =
    useSubCategories(category.code);

  return (
    <section
      aria-label="Subcategorías"
      className="flex min-w-0 flex-[999_1_460px] flex-col gap-4 rounded-[14px] border pt-6 pb-2 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-base leading-none font-semibold">
            Subcategorías de {category.code}
          </h2>
          <p className="text-sm text-muted-foreground">
            {pluralize(category.subCategoryCount, "subcategoría", "subcategorías")} ·{" "}
            {pluralize(category.productCount, "producto", "productos")}
          </p>
        </div>
        <Button asChild variant="outline" className="h-8 px-3">
          <Link href={`/products?category=${encodeURIComponent(category.code)}`}>
            Ver productos
          </Link>
        </Button>
      </div>

      {isPending ? (
        <div className="px-6 pb-4">
          <TableSkeleton rows={category.subCategoryCount || 3} columns={3} label="Cargando subcategorías" />
        </div>
      ) : isError ? (
        <ErrorState title="No se pudieron cargar las subcategorías" onRetry={() => refetch()} retrying={isFetching} />
      ) : (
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
                  {formatCount(sub.productCount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
