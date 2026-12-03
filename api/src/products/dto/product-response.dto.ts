import { toIsoSeconds } from '../../common/dates';
import { Product } from '../entities/product.entity';

export class ProductResponseDto {
  /** @example 1 */
  id: number;

  /**
   * Siempre 12 dígitos, con ceros a la izquierda.
   * @example "010433218194"
   */
  upcCode: string;

  /** @example "Agua Mineral 1.5L" */
  upcDescription: string | null;

  /**
   * Categoría de la subcategoría.
   * @example "BEB"
   */
  categoryCode: string;

  /** @example "BEB-AGU" */
  subCategoryCode: string;

  /**
   * UTC, sin milisegundos.
   * @example "2026-01-15T14:30:00Z"
   */
  dateAdded: string;

  /**
   * UTC, sin milisegundos.
   * @example "2026-01-15T14:30:00Z"
   */
  updatedDate: string;

  /** @example "admin@prueba.local" */
  addedBy: string;

  /** @example "admin@prueba.local" */
  modifiedBy: string;

  /**
   * `Id` del registro en el CSV original; vacío en productos creados desde la
   * aplicación.
   * @example 102
   */
  sourceId: number | null;
}

/** Requiere el producto con su subcategoría cargada. */
export function toProductResponse(product: Product): ProductResponseDto {
  return {
    id: product.id,
    upcCode: product.upcCode,
    upcDescription: product.upcDescription,
    categoryCode: product.subCategory.categoryCode,
    subCategoryCode: product.subCategoryCode,
    dateAdded: toIsoSeconds(product.dateAdded),
    updatedDate: toIsoSeconds(product.updatedDate),
    addedBy: product.addedBy,
    modifiedBy: product.modifiedBy,
    sourceId: product.sourceId,
  };
}
