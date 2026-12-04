import { z } from "zod";

/** Exactamente 12 dígitos; el cero inicial es parte del código. */
export const UPC_CODE_LENGTH = 12;
export const UPC_CODE_PATTERN = /^\d{12}$/;

/** Fechas de la API: UTC sin milisegundos, p. ej. `2026-01-15T14:30:00Z`. */
const utcDateSchema = z.iso.datetime();

/** Producto tal como lo devuelve la API (`ProductResponseDto`). */
export const productSchema = z.object({
  id: z.number().int(),
  upcCode: z.string().regex(UPC_CODE_PATTERN),
  upcDescription: z.string().nullable(),
  categoryCode: z.string(),
  subCategoryCode: z.string(),
  dateAdded: utcDateSchema,
  updatedDate: utcDateSchema,
  addedBy: z.string(),
  modifiedBy: z.string(),
  /** `Id` del CSV original; `null` en productos creados desde la aplicación. */
  sourceId: z.number().int().nullable(),
});

/** Respuesta de `GET /products`: una página del listado filtrado. */
export const paginatedProductsSchema = z.object({
  items: z.array(productSchema),
  /** Total de productos que cumplen los filtros. */
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  /** 0 si no hay resultados. */
  totalPages: z.number().int().nonnegative(),
});

/** Parámetros de `GET /products`; los vacíos no se envían. */
export interface ProductListParams {
  q?: string;
  category?: string | null;
  subcategory?: string | null;
  /** UPC exacto, 12 dígitos. */
  upc?: string;
  page?: number;
  limit?: number;
}

/**
 * Body de crear (POST) y editar (PUT). Las fechas y los usuarios de auditoría
 * los pone la API. Mismas reglas que `ProductInputDto`.
 */
export const productInputSchema = z.object({
  upcCode: z
    .string()
    .min(1, "El código UPC es obligatorio.")
    .regex(
      UPC_CODE_PATTERN,
      `El código UPC debe tener exactamente ${UPC_CODE_LENGTH} dígitos.`,
    ),
  upcDescription: z
    .string()
    .max(255, "La descripción admite como máximo 255 caracteres."),
  categoryCode: z.string().min(1, "Selecciona una categoría."),
  subCategoryCode: z.string().min(1, "Selecciona una subcategoría."),
});

export type Product = z.infer<typeof productSchema>;
export type PaginatedProducts = z.infer<typeof paginatedProductsSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
