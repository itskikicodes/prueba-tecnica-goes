import { z } from "zod";

const countSchema = z.number().int().nonnegative();

/** `GET /categories`, con conteos calculados en la base. */
export const categorySchema = z.object({
  code: z.string(),
  subCategoryCount: countSchema,
  /** Productos de todas sus subcategorías. */
  productCount: countSchema,
});

/** `GET /categories/:categoryCode/subcategories` */
export const subCategorySchema = z.object({
  code: z.string(),
  categoryCode: z.string(),
  productCount: countSchema,
});

export const categoryListSchema = z.array(categorySchema);
export const subCategoryListSchema = z.array(subCategorySchema);

export type Category = z.infer<typeof categorySchema>;
export type SubCategory = z.infer<typeof subCategorySchema>;
