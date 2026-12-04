import {
  categoryListSchema,
  subCategoryListSchema,
  type Category,
  type SubCategory,
} from "@/schemas/category.schema";
import { apiRequest } from "@/services/api-client";

export const categoriesService = {
  /** `GET /categories`, con conteos de subcategorías y productos. */
  list(): Promise<Category[]> {
    return apiRequest("/categories", { schema: categoryListSchema });
  },

  /** `GET /categories/:code/subcategories`. 404 si la categoría no existe. */
  listSubCategories(categoryCode: string): Promise<SubCategory[]> {
    return apiRequest(
      `/categories/${encodeURIComponent(categoryCode)}/subcategories`,
      { schema: subCategoryListSchema },
    );
  },
};
