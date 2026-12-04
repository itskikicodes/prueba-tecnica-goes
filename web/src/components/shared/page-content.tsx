import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Contenedor del contenido de una página del panel, con su ancho máximo. */
export function PageContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "flex w-full max-w-[1360px] flex-col gap-4 px-4 pt-3 pb-10 md:px-8 md:pt-6",
        className,
      )}
    >
      {children}
    </main>
  );
}
