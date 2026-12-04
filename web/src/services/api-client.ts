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

  static isNotFound(error: unknown): boolean {
    return ApiError.hasStatus(error, 404);
  }

  static hasStatus(error: unknown, status: number): error is ApiError {
    return error instanceof ApiError && error.status === status;
  }
}

/** La respuesta llegó, pero no tiene la forma que espera el schema. */
export class ApiResponseFormatError extends Error {
  constructor(readonly path: string) {
    super(`Respuesta con formato inesperado: ${path}`);
    this.name = "ApiResponseFormatError";
  }
}

type QueryValue = string | number | null | undefined;

interface RequestOptions<T> {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Parámetros de la URL; los vacíos no se envían. */
  query?: Record<string, QueryValue>;
  body?: unknown;
  /** Schema con el que se valida la respuesta. */
  schema: z.ZodType<T>;
  /**
   * `false` para rutas públicas (login): no envía el token y un 401 no cierra
   * la sesión.
   */
  auth?: boolean;
  /**
   * Códigos de error cuya respuesta es un resultado válido (p. ej. el 503 de
   * `/health` con la base caída): se valida contra `schema` en vez de lanzar.
   */
  acceptStatus?: readonly number[];
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== null && value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  const search = params.toString();
  return `${API_URL}${path}${search ? `?${search}` : ""}`;
}

/**
 * Cliente de la API: arma la URL, manda el token de la sesión, valida la
 * respuesta con zod y convierte los errores en `ApiError`. Ante un 401 cierra
 * la sesión como vencida; el guard del panel lleva a `/login?expired=1`.
 * Los componentes no lo usan directo: pasan por un service.
 */
export async function apiRequest<T>(
  path: string,
  {
    method = "GET",
    query,
    body,
    schema,
    auth = true,
    acceptStatus = [],
  }: RequestOptions<T>,
): Promise<T> {
  if (!API_URL) throw new Error("Falta NEXT_PUBLIC_API_URL en el .env de la raíz");

  const session = useSessionStore.getState();
  const token = auth ? session.token : null;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, ["No se pudo conectar con la API."]);
  }

  // 204 (DELETE) no trae body: se valida `undefined` contra el schema.
  const data: unknown =
    response.status === 204
      ? undefined
      : await response.json().catch(() => undefined);

  if (!response.ok && !acceptStatus.includes(response.status)) {
    if (response.status === 401 && token) session.signOut("expired");
    const parsed = apiErrorSchema.safeParse(data);
    throw parsed.success
      ? ApiError.fromBody(parsed.data)
      : new ApiError(response.status, ["Error inesperado."]);
  }

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    console.error(`Respuesta inesperada de ${path}`, parsed.error.issues);
    throw new ApiResponseFormatError(path);
  }
  return parsed.data;
}
