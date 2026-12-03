import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

// Body de crear (POST) y editar (PUT, producto completo). Las fechas y los
// usuarios de auditoría los pone la API: si el body los trae, 400.
// class-validator ejecuta los decoradores de abajo hacia arriba.
export class ProductInputDto {
  /**
   * Texto de exactamente 12 dígitos; el cero inicial es parte del código.
   * @example "010433218194"
   */
  @Matches(/^\d{12}$/, { message: 'upcCode debe tener exactamente 12 dígitos' })
  @IsString({ message: 'upcCode debe ser texto' })
  @IsNotEmpty({ message: 'upcCode es obligatorio' })
  upcCode: string;

  /**
   * Opcional. Vacía o solo con espacios se guarda como null.
   * @example "Agua Mineral 1.5L"
   */
  @MaxLength(255, {
    message: 'upcDescription admite como máximo 255 caracteres',
  })
  @IsString({ message: 'upcDescription debe ser texto' })
  @IsOptional()
  upcDescription?: string | null;

  /** @example "BEB" */
  @MaxLength(20, { message: 'categoryCode admite como máximo 20 caracteres' })
  @IsString({ message: 'categoryCode debe ser texto' })
  @IsNotEmpty({ message: 'categoryCode es obligatorio' })
  categoryCode: string;

  /**
   * Debe pertenecer a la categoría.
   * @example "BEB-AGU"
   */
  @MaxLength(20, {
    message: 'subCategoryCode admite como máximo 20 caracteres',
  })
  @IsString({ message: 'subCategoryCode debe ser texto' })
  @IsNotEmpty({ message: 'subCategoryCode es obligatorio' })
  subCategoryCode: string;
}
