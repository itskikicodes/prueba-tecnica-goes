import { z } from "zod";

/** `GET /categories` */
export const categorySchema = z.object({
  code: z.string(),
});

/** `GET /categories/:categoryCode/subcategories` */
export const subCategorySchema = z.object({
  code: z.string(),
  categoryCode: z.string(),
});

export const categoryListSchema = z.array(categorySchema);
export const subCategoryListSchema = z.array(subCategorySchema);

export type Category = z.infer<typeof categorySchema>;
export type SubCategory = z.infer<typeof subCategorySchema>;
