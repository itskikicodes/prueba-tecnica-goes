import { healthSchema, type Health } from "@/schemas/health.schema";
import { apiRequest } from "@/services/api-client";

export const healthService = {
  /**
   * `GET /health`, sin token. El 503 (base de datos caída) se devuelve como
   * respuesta válida; solo lanza si la API no responde o responde otra cosa.
   */
  check(): Promise<Health> {
    return apiRequest("/health", {
      schema: healthSchema,
      auth: false,
      acceptStatus: [503],
    });
  },
};
