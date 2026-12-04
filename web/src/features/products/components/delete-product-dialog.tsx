"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ProductDescription } from "@/features/products/components/product-description";
import {
  forgetProduct,
  invalidateProductLists,
  useDeleteProduct,
} from "@/features/products/hooks/use-product-mutations";
import { notifyError } from "@/lib/notify-error";
import type { Product } from "@/schemas/product.schema";
import { ApiError } from "@/services/api-client";

interface DeleteProductDialogProps {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Después de eliminar, p. ej. volver al listado desde el detalle. */
  onDeleted?: () => void;
}

export function DeleteProductDialog({
  product,
  open,
  onOpenChange,
  onDeleted,
}: DeleteProductDialogProps) {
  const queryClient = useQueryClient();
  const deleteProduct = useDeleteProduct();

  function finish() {
    onOpenChange(false);
    onDeleted?.();
  }

  function handleConfirm() {
    deleteProduct.mutate(product.id, {
      onSuccess: () => {
        toast.success("Producto eliminado", {
          description: `UPC ${product.upcCode}`,
        });
        finish();
      },
      onError: (error) => {
        if (ApiError.isNotFound(error)) {
          // Otro usuario lo eliminó antes: el resultado es el mismo.
          toast.warning("El producto ya no existe", {
            description: "Ya había sido eliminado.",
          });
          forgetProduct(queryClient, product.id);
          invalidateProductLists(queryClient);
          finish();
          return;
        }
        // 403, API caída o error inesperado; el diálogo sigue abierto.
        notifyError(error);
      },
    });
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="¿Eliminar este producto?"
      description={
        <>
          Se eliminará{" "}
          <strong className="font-medium text-foreground">
            <ProductDescription product={product} />
          </strong>{" "}
          (UPC <span className="font-mono">{product.upcCode}</span>) del
          catálogo. Esta acción no se puede deshacer.
        </>
      }
      confirmLabel="Sí, eliminar"
      pendingLabel="Eliminando…"
      pending={deleteProduct.isPending}
      onConfirm={handleConfirm}
      destructive
    />
  );
}
