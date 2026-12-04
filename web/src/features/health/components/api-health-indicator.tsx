"use client";

import { useSidebar } from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useApiHealth,
  type ApiHealthStatus,
} from "@/features/health/hooks/use-api-health";
import { cn } from "@/lib/utils";

const STATUS_VIEW: Record<ApiHealthStatus, { label: string; dot: string }> = {
  loading: {
    label: "Comprobando la API…",
    dot: "bg-sidebar-foreground/40 animate-pulse",
  },
  ok: {
    label: "API y base de datos operativas",
    dot: "bg-emerald-400 ring-emerald-400/25",
  },
  "database-down": {
    label: "Base de datos sin conexión",
    dot: "bg-amber-400 ring-amber-400/25",
  },
  "api-down": {
    label: "API sin conexión",
    dot: "bg-red-400 ring-red-400/25",
  },
};

/**
 * Estado de la API y de la base de datos (`GET /health`) en el pie del
 * sidebar. Con el sidebar colapsado queda solo el punto; el texto pasa al
 * tooltip y sigue disponible para lectores de pantalla.
 */
export function ApiHealthIndicator() {
  const status = useApiHealth();
  const { isMobile, state } = useSidebar();
  const { label, dot } = STATUS_VIEW[status];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          role="status"
          data-status={status}
          className="flex h-8 items-center gap-2 overflow-hidden px-2 text-xs text-sidebar-foreground/80 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          {/* Caja del tamaño de los íconos del menú, para alinear el punto. */}
          <span
            aria-hidden="true"
            className="flex size-4 shrink-0 items-center justify-center"
          >
            <span
              className={cn("size-2 rounded-full ring-[3px] ring-transparent", dot)}
            />
          </span>
          <span className="truncate group-data-[collapsible=icon]:sr-only">
            {label}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent
        side="right"
        align="center"
        hidden={state !== "collapsed" || isMobile}
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
