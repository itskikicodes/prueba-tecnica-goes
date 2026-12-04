import { PlusIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

/** Botón "Nuevo producto"; `compact` es el botón cuadrado del header mobile. */
export function NewProductButton({ compact }: { compact?: boolean }) {
  return compact ? (
    <Button asChild size="icon" className="size-11">
      <Link href="/products/new" aria-label="Nuevo producto">
        <PlusIcon className="size-[18px]" />
      </Link>
    </Button>
  ) : (
    <Button asChild>
      <Link href="/products/new">
        <PlusIcon />
        Nuevo producto
      </Link>
    </Button>
  );
}
