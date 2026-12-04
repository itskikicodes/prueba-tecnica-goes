import { z } from "zod";

const componentStatusSchema = z.enum(["ok", "error"]);

/**
 * `GET /health` (público). La API responde 200 si todo está bien y 503 con el
 * mismo body cuando la base de datos no responde.
 */
export const healthSchema = z.object({
  status: componentStatusSchema,
  api: componentStatusSchema,
  database: componentStatusSchema,
  timestamp: z.string(),
});

export type Health = z.infer<typeof healthSchema>;
