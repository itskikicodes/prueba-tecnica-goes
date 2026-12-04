import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Radix Select no admite un ítem con valor vacío: "todos" usa este valor. */
const ALL = "__all__";

interface FilterSelectProps {
  value: string | null;
  onChange: (value: string | null) => void;
  options: readonly string[];
  /** Texto de la opción "todos", p. ej. "Todas las categorías". */
  allLabel: string;
  /** Nombre accesible del filtro. */
  label: string;
  disabled?: boolean;
  className?: string;
}

/** Select de filtro con una opción para quitarlo. */
export function FilterSelect({
  value,
  onChange,
  options,
  allLabel,
  label,
  disabled,
  className,
}: FilterSelectProps) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(v) => onChange(v === ALL ? null : v)}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label={label}
        className={cn("h-11! w-full md:h-9!", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
