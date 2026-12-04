import { z } from "zod";

/** Forma única de los errores de la API (`ErrorResponseDto`). */
export const apiErrorSchema = z.object({
  statusCode: z.number().int(),
  error: z.string(),
  message: z.array(z.string()),
  /** Solo en errores 500: identificador para buscar el detalle en el log. */
  errorId: z.string().optional(),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
