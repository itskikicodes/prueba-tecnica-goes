import { Skeleton } from "@/components/ui/skeleton";

/** Lo que se ve del panel mientras se lee la sesión. */
export function PanelSkeleton() {
  return (
    <div className="flex min-h-svh" aria-busy="true" aria-label="Cargando">
      <div className="hidden w-64 shrink-0 bg-sidebar md:block" />
      <div className="flex flex-1 flex-col">
        <div className="h-14 border-b md:h-16" />
        <div className="flex flex-col gap-4 px-4 py-6 md:px-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}
