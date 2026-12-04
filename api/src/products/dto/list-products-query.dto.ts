import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const DEFAULT_PAGE_SIZE = 10;
// Permite ver el catálogo completo en una sola página ("Todos" en el Front).
export const MAX_PAGE_SIZE = 1000;
export const MAX_PAGE = 100_000;

// Filtros y paginación de GET /products. Todos son opcionales; los filtros se
// combinan entre sí. class-validator ejecuta los decoradores de abajo hacia
// arriba.
export class ListProductsQueryDto {
  /**
   * Busca en la descripción, sin distinguir mayúsculas ni tildes.
   * @example "leche"
   */
  @MaxLength(100, { message: 'q admite como máximo 100 caracteres' })
  @IsString({ message: 'q debe ser texto' })
  @IsOptional()
  q?: string;

  /**
   * Código de la categoría.
   * @example "LAC"
   */
  @MaxLength(20, { message: 'category admite como máximo 20 caracteres' })
  @IsString({ message: 'category debe ser texto' })
  @IsOptional()
  category?: string;

  /**
   * Código de la subcategoría.
   * @example "LAC-LEC"
   */
  @MaxLength(20, { message: 'subcategory admite como máximo 20 caracteres' })
  @IsString({ message: 'subcategory debe ser texto' })
  @IsOptional()
  subcategory?: string;

  /**
   * Coincidencia exacta del UPC; sirve para saber si un código ya existe.
   * @example "010433218194"
   */
  @Matches(/^\d{12}$/, { message: 'upc debe tener exactamente 12 dígitos' })
  @IsString({ message: 'upc debe ser texto' })
  @IsOptional()
  upc?: string;

  // Con valor por defecto el plugin de Swagger lo marcaría como obligatorio.
  @ApiPropertyOptional({
    description: 'Página, desde 1.',
    default: 1,
    minimum: 1,
    maximum: MAX_PAGE,
  })
  @Max(MAX_PAGE, { message: `page debe ser menor o igual a ${MAX_PAGE}` })
  @Min(1, { message: 'page debe ser mayor o igual a 1' })
  @IsInt({ message: 'page debe ser un número entero' })
  @Type(() => Number)
  @IsOptional()
  page: number = 1;

  @ApiPropertyOptional({
    description: 'Productos por página.',
    default: DEFAULT_PAGE_SIZE,
    minimum: 1,
    maximum: MAX_PAGE_SIZE,
  })
  @Max(MAX_PAGE_SIZE, {
    message: `limit debe ser menor o igual a ${MAX_PAGE_SIZE}`,
  })
  @Min(1, { message: 'limit debe ser mayor o igual a 1' })
  @IsInt({ message: 'limit debe ser un número entero' })
  @Type(() => Number)
  @IsOptional()
  limit: number = DEFAULT_PAGE_SIZE;
}
