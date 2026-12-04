export class CategoryResponseDto {
  /** @example "BEB" */
  code: string;

  /** @example 4 */
  subCategoryCount: number;

  /**
   * Productos de todas sus subcategorías.
   * @example 40
   */
  productCount: number;
}
