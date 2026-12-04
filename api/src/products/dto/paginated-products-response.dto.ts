import { ProductResponseDto } from './product-response.dto';

export class PaginatedProductsResponseDto {
  /** Productos de la página pedida, ordenados por id. */
  items: ProductResponseDto[];

  /**
   * Total de productos que cumplen los filtros.
   * @example 111
   */
  total: number;

  /** @example 1 */
  page: number;

  /** @example 10 */
  limit: number;

  /**
   * Cantidad de páginas con esos filtros (0 si no hay resultados).
   * @example 12
   */
  totalPages: number;
}
