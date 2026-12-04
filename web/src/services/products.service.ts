import { z } from "zod";

import {
  paginatedProductsSchema,
  productSchema,
  type PaginatedProducts,
  type Product,
  type ProductInput,
  type ProductListParams,
} from "@/schemas/product.schema";
import { apiRequest } from "@/services/api-client";

export const productsService = {
  /** `GET /products`: la API filtra y pagina. */
  list({
    q,
    category,
    subcategory,
    upc,
    page,
    limit,
  }: ProductListParams): Promise<PaginatedProducts> {
    return apiRequest("/products", {
      query: { q: q?.trim(), category, subcategory, upc, page, limit },
      schema: paginatedProductsSchema,
    });
  },

  /** `GET /products/:id`. 404 si no existe. */
  getById(id: number): Promise<Product> {
    return apiRequest(`/products/${id}`, { schema: productSchema });
  },

  /** `POST /products`. 400 si el body no es válido, 409 si el UPC ya existe. */
  create(input: ProductInput): Promise<Product> {
    return apiRequest("/products", {
      method: "POST",
      body: input,
      schema: productSchema,
    });
  },

  /** `PUT /products/:id` con el producto completo. Además, 404 si no existe. */
  update(id: number, input: ProductInput): Promise<Product> {
    return apiRequest(`/products/${id}`, {
      method: "PUT",
      body: input,
      schema: productSchema,
    });
  },

  /** `DELETE /products/:id`: 204 sin body. 404 si no existe. */
  remove(id: number): Promise<void> {
    return apiRequest(`/products/${id}`, {
      method: "DELETE",
      schema: z.undefined(),
    });
  },
};
