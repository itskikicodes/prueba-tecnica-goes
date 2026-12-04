import Link from "next/link";

import { CodeBadge } from "@/components/shared/code-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductDescription } from "@/features/products/components/product-description";
import { ProductRowActions } from "@/features/products/components/product-row-actions";
import { formatUtcDateTime } from "@/lib/format";
import type { Product } from "@/schemas/product.schema";

interface ProductsTableProps {
  products: Product[];
  isAdmin: boolean;
}

const COLUMNS = [
  "Descripción",
  "Código UPC",
  "Categoría",
  "Subcategoría",
  "Fecha de alta",
  "Última modificación",
];

export function ProductsTable({ products, isAdmin }: ProductsTableProps) {
  return (
    <div className="overflow-hidden rounded-[10px] border">
      <Table className="min-w-[900px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead key={column} className="h-10 px-3 font-medium text-muted-foreground">
                {column}
              </TableHead>
            ))}
            <TableHead className="w-14 px-3">
              <span className="sr-only">Acciones</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell className="px-3 py-2">
                <Link
                  href={`/products/${product.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  <ProductDescription product={product} />
                </Link>
              </TableCell>
              <TableCell className="px-3 py-2 font-mono text-[13px]">
                {product.upcCode}
              </TableCell>
              <TableCell className="px-3 py-2">
                <CodeBadge>{product.categoryCode}</CodeBadge>
              </TableCell>
              <TableCell className="px-3 py-2">
                <CodeBadge variant="outline">{product.subCategoryCode}</CodeBadge>
              </TableCell>
              <TableCell className="px-3 py-2 text-muted-foreground">
                {formatUtcDateTime(product.dateAdded)}
              </TableCell>
              <TableCell className="px-3 py-2 text-muted-foreground">
                {formatUtcDateTime(product.updatedDate)}
              </TableCell>
              <TableCell className="px-3 py-1.5 text-right">
                <ProductRowActions product={product} isAdmin={isAdmin} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
