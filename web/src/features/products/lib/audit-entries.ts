import type { DetailItem } from "@/components/shared/detail-list";
import { formatUtcDateTime } from "@/lib/format";
import type { Product } from "@/schemas/product.schema";

/** Datos de auditoría de un producto, en el orden del diseño. */
export function auditEntries(product: Product): DetailItem[] {
  return [
    { label: "Fecha de alta", value: formatUtcDateTime(product.dateAdded) },
    { label: "Creado por", value: product.addedBy },
    { label: "Última modificación", value: formatUtcDateTime(product.updatedDate) },
    { label: "Modificado por", value: product.modifiedBy },
  ];
}
