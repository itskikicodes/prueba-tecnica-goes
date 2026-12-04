import { TableSkeleton } from "@/components/shared/table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { PRODUCTS_PAGE_SIZE } from "@/features/products/constants";

/** Tabla en escritorio y tarjetas en mobile, mientras carga el listado. */
export function ProductsSkeleton() {
  return (
    <>
      <div className="hidden md:block">
        <TableSkeleton rows={PRODUCTS_PAGE_SIZE} columns={6} label="Cargando productos" />
      </div>
      <div role="status" aria-label="Cargando productos" className="flex flex-col gap-2.5 md:hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-[106px] w-full rounded-xl" />
        ))}
      </div>
    </>
  );
}
