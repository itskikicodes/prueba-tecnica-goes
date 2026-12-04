import {
  paginatedProductsSchema,
  productSchema,
  type PaginatedProducts,
  type Product,
  type ProductListParams,
} from "@/schemas/product.schema";
import { apiRequest } from "@/services/api-client";

export const productsService = {
  /** `GET /products`: la API filtra y pagina. */
  list({
    q,
    category,
    subcategory,
    page,
    limit,
  }: ProductListParams): Promise<PaginatedProducts> {
    return apiRequest("/products", {
      query: { q: q?.trim(), category, subcategory, page, limit },
      schema: paginatedProductsSchema,
    });
  },

  /** `GET /products/:id`. 404 si no existe. */
  getById(id: number): Promise<Product> {
    return apiRequest(`/products/${id}`, { schema: productSchema });
  },
};
