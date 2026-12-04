import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCount, pluralize } from "@/lib/format";

interface DataPaginationProps {
  /** Página actual, desde 1. */
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  /** Elementos en la página actual. */
  itemCount: number;
  /** Nombre del elemento en singular y plural: ["producto", "productos"]. */
  itemLabel: readonly [singular: string, plural: string];
  onPageChange: (page: number) => void;
}

export function DataPagination({
  page,
  limit,
  total,
  totalPages,
  itemCount,
  itemLabel,
  onPageChange,
}: DataPaginationProps) {
  const from = itemCount === 0 ? 0 : (page - 1) * limit + 1;
  const to = itemCount === 0 ? 0 : from + itemCount - 1;
  const lastPage = Math.max(1, totalPages);
  const buttons = [
    { label: "Primera página", icon: ChevronsLeftIcon, to: 1, disabled: page <= 1 },
    { label: "Página anterior", icon: ChevronLeftIcon, to: page - 1, disabled: page <= 1 },
    { label: "Página siguiente", icon: ChevronRightIcon, to: page + 1, disabled: page >= lastPage },
    { label: "Última página", icon: ChevronsRightIcon, to: lastPage, disabled: page >= lastPage },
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
          Página {formatCount(page)} de {formatCount(lastPage)}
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
