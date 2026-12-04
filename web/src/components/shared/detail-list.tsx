import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface DetailItem {
  label: string;
  value: ReactNode;
  /** Valor en fuente monoespaciada (códigos). */
  mono?: boolean;
}

/** Lista de pares etiqueta/valor, una fila por dato. */
export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="flex flex-col">
      {items.map(({ label, value, mono }) => (
        <div
          key={label}
          className="flex justify-between gap-4 border-b border-neutral-100 py-2.5 text-sm last:border-0"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd className={cn("text-right font-medium", mono && "font-mono text-[13px] font-normal")}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
