import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { categoryKeys } from "@/features/categories/query-keys";
import { productKeys } from "@/features/products/query-keys";
import type { ProductInput } from "@/schemas/product.schema";
import { productsService } from "@/services/products.service";

/**
 * Lo que cambia al escribir un producto: los listados y los conteos de
 * categorías (y con ellos el total del menú). Los que están en pantalla se
 * vuelven a pedir; el resto, al volver a mostrarse.
 */
export function invalidateProductLists(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: productKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
}

/**
 * El detalle de un producto que ya no existe queda marcado como viejo, sin
 * volver a pedirlo: la pantalla que lo muestra está por salir y no debe
 * pasar por "no encontrado".
 */
export function forgetProduct(queryClient: QueryClient, id: number) {
  void queryClient.invalidateQueries({
    queryKey: productKeys.detail(id),
    refetchType: "none",
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) => productsService.create(input),
    onSuccess: (product) => {
      queryClient.setQueryData(productKeys.detail(product.id), product);
      invalidateProductLists(queryClient);
    },
  });
}

export function useUpdateProduct(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) => productsService.update(id, input),
    onSuccess: (product) => {
      queryClient.setQueryData(productKeys.detail(id), product);
      invalidateProductLists(queryClient);
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => productsService.remove(id),
    onSuccess: (_, id) => {
      forgetProduct(queryClient, id);
      invalidateProductLists(queryClient);
    },
  });
}
