import { useQuery } from "@tanstack/react-query";

import { healthService } from "@/services/health.service";

export const healthKeys = {
  all: ["health"] as const,
};

/** Estado que muestra el indicador del sidebar. */
export type ApiHealthStatus = "loading" | "ok" | "database-down" | "api-down";

const POLL_INTERVAL_MS = 30_000;

/**
 * Consulta `GET /health` cada 30 s y al volver a la pestaña. Sin respuesta (o
 * con una que no se entiende) la API se considera caída. Sus errores no
 * muestran el toast global: el indicador ya los comunica.
 */
export function useApiHealth(): ApiHealthStatus {
  const { data, isError, isPending } = useQuery({
    queryKey: healthKeys.all,
    queryFn: healthService.check,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
    staleTime: 0,
    // La siguiente consulta llega en 30 s; reintentar solo retrasa el aviso.
    retry: false,
    meta: { silentError: true },
  });

  // Si una consulta falla después de una exitosa, `data` conserva el último
  // valor: el error tiene prioridad.
  if (isError) return "api-down";
  if (isPending) return "loading";
  if (data.api !== "ok") return "api-down";
  if (data.database !== "ok") return "database-down";
  return "ok";
}
