import { Skeleton } from "@/components/ui/skeleton";

interface TableSkeletonProps {
  rows: number;
  columns: number;
  /** Etiqueta para lectores de pantalla. */
  label: string;
}

/** Filas de relleno mientras carga una tabla. */
export function TableSkeleton({ rows, columns, label }: TableSkeletonProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex flex-col overflow-hidden rounded-[10px] border"
    >
      <div className="flex h-10 items-center gap-6 border-b px-3">
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex h-[45px] items-center gap-6 border-b px-3 last:border-0">
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}
