import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  /** Opciones de "Mostrar"; sin ellas no se muestra el selector. */
  pageSizeOptions?: readonly { value: number; label: string }[];
  onPageSizeChange?: (limit: number) => void;
}

export function DataPagination({
  page,
  limit,
  total,
  totalPages,
  itemCount,
  itemLabel,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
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
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-muted-foreground">
          Mostrando {formatCount(from)}–{formatCount(to)} de{" "}
          {pluralize(total, ...itemLabel)}
        </span>
        {pageSizeOptions && onPageSizeChange && (
          <div className="flex items-center gap-2">
            <span id="page-size-label" className="text-muted-foreground">
              Mostrar
            </span>
            <Select
              value={String(limit)}
              onValueChange={(value) => onPageSizeChange(Number(value))}
            >
              <SelectTrigger
                aria-labelledby="page-size-label"
                className="w-[92px]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="start">
                {pageSizeOptions.map((option) => (
                  <SelectItem key={option.value} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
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
