"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ProductDescription } from "@/features/products/components/product-description";
import type { Product } from "@/schemas/product.schema";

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
  function handleConfirm() {
    // F1: datos de ejemplo. En F2 se llama a DELETE /products/:id.
    toast.success("Producto eliminado", {
      description: "Con datos de ejemplo: se eliminará al conectar la API.",
    });
    onDeleted?.();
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
      onConfirm={handleConfirm}
      destructive
    />
  );
}
