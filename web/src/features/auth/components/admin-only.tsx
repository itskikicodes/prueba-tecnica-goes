"use client";

import { ChevronLeftIcon, ShieldXIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/use-session";

/**
 * Muestra el contenido solo al admin. Es experiencia de usuario: el permiso
 * real lo aplica la API (403).
 */
export function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useSession();
  if (isAdmin) return children;
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <EmptyState
        as="h1"
        icon={ShieldXIcon}
        title="No tienes permiso"
        description="Tu rol permite consultar productos, pero no crearlos ni editarlos."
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
  );
}
