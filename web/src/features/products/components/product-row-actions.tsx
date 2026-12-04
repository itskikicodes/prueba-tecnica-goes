"use client";

import { EllipsisIcon, EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteProductDialog } from "@/features/products/components/delete-product-dialog";
import type { Product } from "@/schemas/product.schema";

interface ProductRowActionsProps {
  product: Product;
  isAdmin: boolean;
}

/** Admin: menú con ver, editar y eliminar. Manager: solo ver detalle. */
export function ProductRowActions({ product, isAdmin }: ProductRowActionsProps) {
  const detailHref = `/products/${product.id}`;
  const [deleting, setDeleting] = useState(false);

  if (!isAdmin) {
    return (
      <Button asChild variant="ghost" size="icon">
        <Link href={detailHref} aria-label="Ver detalle">
          <EyeIcon />
        </Link>
      </Button>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Abrir acciones">
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={detailHref}>
              <EyeIcon />
              Ver detalle
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`${detailHref}/edit`}>
              <PencilIcon />
              Editar
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
            <Trash2Icon />
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteProductDialog
        product={product}
        open={deleting}
        onOpenChange={setDeleting}
      />
    </>
  );
}
