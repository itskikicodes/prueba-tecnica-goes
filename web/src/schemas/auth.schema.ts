import { z } from "zod";

/** Body de `POST /auth/login`. Mismos límites que `LoginDto`. */
export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Ingresa tu usuario.")
    .max(100, "El usuario admite como máximo 100 caracteres."),
  password: z
    .string()
    .min(1, "Ingresa tu contraseña.")
    .max(255, "La contraseña admite como máximo 255 caracteres."),
});

/** Respuesta de `POST /auth/login`. */
export const accessTokenSchema = z.object({
  accessToken: z.string().min(1),
});

export const userRoleSchema = z.enum(["admin", "manager"]);

/**
 * Payload del JWT. El Front lo lee sin verificar la firma: solo lo usa para
 * mostrar el usuario y el rol y para saber cuándo vence. La API verifica.
 */
export const jwtPayloadSchema = z.object({
  sub: z.number().int(),
  username: z.string().min(1),
  role: userRoleSchema,
  iat: z.number(),
  exp: z.number(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type AccessToken = z.infer<typeof accessTokenSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
export type JwtPayload = z.infer<typeof jwtPayloadSchema>;
