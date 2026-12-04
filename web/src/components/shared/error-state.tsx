import { RotateCwIcon, TriangleAlertIcon } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  /** Qué no se pudo cargar: "los productos". */
  what: string;
  onRetry: () => void;
  /** Mientras reintenta, el botón queda deshabilitado. */
  retrying?: boolean;
}

/** Estado de error de una consulta, con botón para reintentar. */
export function ErrorState({ what, onRetry, retrying }: ErrorStateProps) {
  return (
    <EmptyState
      icon={TriangleAlertIcon}
      title={`No se pudieron cargar ${what}`}
      description="Revisa tu conexión o intenta de nuevo en unos segundos."
      action={
        <Button variant="outline" onClick={onRetry} disabled={retrying}>
          <RotateCwIcon className={retrying ? "animate-spin" : undefined} />
          Reintentar
        </Button>
      }
    />
  );
}
