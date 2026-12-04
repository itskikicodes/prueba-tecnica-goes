export type HealthStatus = 'ok' | 'error';

export class HealthResponseDto {
  /**
   * `ok` si la API y la base responden; `error` si algo falla.
   * @example "ok"
   */
  status: HealthStatus;

  /** @example "ok" */
  api: HealthStatus;

  /**
   * Resultado de una consulta a PostgreSQL.
   * @example "ok"
   */
  database: HealthStatus;

  /**
   * UTC, sin milisegundos.
   * @example "2026-12-03T20:15:00Z"
   */
  timestamp: string;
}
