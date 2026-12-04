import type { z } from "zod";

import { apiErrorSchema, type ApiErrorBody } from "@/schemas/api-error.schema";
import { useSessionStore } from "@/stores/session.store";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** Error de una llamada a la API. `status` es 0 si no hubo respuesta. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
    readonly errorId?: string,
  ) {
    super(messages.join(" "));
    this.name = "ApiError";
  }

  static fromBody(body: ApiErrorBody): ApiError {
    return new ApiError(body.statusCode, body.message, body.errorId);
  }
}

interface RequestOptions<T> {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Schema con el que se valida la respuesta. */
  schema: z.ZodType<T>;
}

/**
 * Cliente mínimo de la API: arma la URL, manda el token de la sesión si hay,
 * valida la respuesta con zod y convierte los errores en `ApiError`.
 * Los componentes no lo usan directo: pasan por un service.
 */
export async function apiRequest<T>(
  path: string,
  { method = "GET", body, schema }: RequestOptions<T>,
): Promise<T> {
  if (!API_URL) throw new Error("Falta NEXT_PUBLIC_API_URL en web/.env");

  const token = useSessionStore.getState().token;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, ["No se pudo conectar con la API."]);
  }

  const data: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(data);
    throw parsed.success
      ? ApiError.fromBody(parsed.data)
      : new ApiError(response.status, ["Error inesperado."]);
  }

  return schema.parse(data);
}
