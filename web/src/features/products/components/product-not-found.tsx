"use client";

import { ChevronLeftIcon, SearchXIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { AppHeader } from "@/components/layout/app-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export function ProductNotFound() {
  const { id } = useParams<{ id: string }>();
  return (
    <>
      <AppHeader breadcrumb={[{ label: "Productos", href: "/products" }, { label: "No encontrado" }]} />
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <EmptyState
          as="h1"
          icon={SearchXIcon}
          title="Producto no encontrado"
          description={`No existe un producto con el ID ${id}. Puede que haya sido eliminado o que el enlace sea incorrecto.`}
          action={
            <Button asChild variant="outline">
              <Link href="/products">
                <ChevronLeftIcon />
                Volver a productos
              </Link>
            </Button>
          }
        />
      </main>
    </>
  );
}
