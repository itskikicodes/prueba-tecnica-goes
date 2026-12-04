import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCount, pluralize } from "@/lib/format";
import type { Page } from "@/lib/paginate";

interface DataPaginationProps {
  page: Page<unknown>;
  /** Nombre del elemento en singular y plural: ["producto", "productos"]. */
  itemLabel: readonly [singular: string, plural: string];
  onPageChange: (page: number) => void;
}

export function DataPagination({
  page: { page, pageCount, from, to, total },
  itemLabel,
  onPageChange,
}: DataPaginationProps) {
  const buttons = [
    { label: "Primera página", icon: ChevronsLeftIcon, to: 1, disabled: page <= 1 },
    { label: "Página anterior", icon: ChevronLeftIcon, to: page - 1, disabled: page <= 1 },
    { label: "Página siguiente", icon: ChevronRightIcon, to: page + 1, disabled: page >= pageCount },
    { label: "Última página", icon: ChevronsRightIcon, to: pageCount, disabled: page >= pageCount },
  ];

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <span className="text-muted-foreground">
        Mostrando {formatCount(from)}–{formatCount(to)} de{" "}
        {pluralize(total, ...itemLabel)}
      </span>
      <div className="flex items-center gap-4">
        <span className="font-medium">
          Página {formatCount(page)} de {formatCount(pageCount)}
        </span>
        <div className="flex gap-2">
          {buttons.map(({ label, icon: Icon, to: target, disabled }) => (
            <Button
              key={label}
              variant="outline"
              size="icon"
              aria-label={label}
              disabled={disabled}
              onClick={() => onPageChange(target)}
            >
              <Icon />
            </Button>
          ))}
        </div>
      </div>
    </nav>
  );
}
