import { jwtPayloadSchema, type JwtPayload } from "@/schemas/auth.schema";

/**
 * Lee el payload de un JWT sin verificar la firma (eso lo hace la API).
 * Devuelve `null` si el token no tiene la forma esperada.
 */
export function decodeJwt(token: string): JwtPayload | null {
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const json: unknown = JSON.parse(new TextDecoder().decode(bytes));
    const parsed = jwtPayloadSchema.safeParse(json);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Milisegundos hasta que vence el token (negativo si ya venció). */
export function msUntilExpiry({ exp }: JwtPayload): number {
  return exp * 1000 - Date.now();
}
