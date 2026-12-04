/**
 * Forma única de todas las respuestas de error (400, 401, 403, 404, 409, 413
 * y 500). Ver AllExceptionsFilter.
 */
export class ErrorResponseDto {
  /** @example 400 */
  statusCode: number;

  /**
   * Frase estándar del código HTTP.
   * @example "Bad Request"
   */
  error: string;

  /**
   * Siempre una lista, con un elemento por mensaje.
   * @example ["upcCode debe tener exactamente 12 dígitos"]
   */
  message: string[];

  /**
   * Solo en errores 500: identificador para buscar el detalle en el log.
   * @example "3f2b8c1e-5d4a-4c7b-9a1e-2b6f0c8d9e7a"
   */
  errorId?: string;
}
