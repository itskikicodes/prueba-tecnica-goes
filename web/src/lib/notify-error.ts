import { toast } from "sonner";

import { ApiError } from "@/services/api-client";

interface ErrorNotice {
  /** También es el id del toast: errores iguales no se apilan. */
  title: string;
  description?: string;
}

/**
 * Qué avisar para un error de la API. `null` si no corresponde un toast:
 * el 401 lo maneja el api-client (sesión vencida) y el 404 cada pantalla.
 */
export function errorNotice(error: unknown): ErrorNotice | null {
  if (error instanceof ApiError) {
    if (error.status === 401 || error.status === 404) return null;
    if (error.status === 0) {
      return {
        title: "No se pudo conectar con la API",
        description: "Revisa que esté en marcha e intenta de nuevo.",
      };
    }
    if (error.status === 403) {
      return { title: "No tienes permiso para esta acción" };
    }
    if (error.status >= 500) {
      return {
        title: "Ocurrió un error inesperado",
        description: error.errorId
          ? `Código de error: ${error.errorId}`
          : undefined,
      };
    }
    return { title: "La solicitud no es válida", description: error.message };
  }
  return {
    title: "Ocurrió un error inesperado",
    description: "La API respondió con un formato inesperado.",
  };
}

/** Muestra un toast para los errores inesperados. */
export function notifyError(error: unknown): void {
  const notice = errorNotice(error);
  if (notice) {
    toast.error(notice.title, { id: notice.title, description: notice.description });
  }
}
