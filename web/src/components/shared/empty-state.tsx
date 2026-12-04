import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Encabezado como h1 cuando el estado es toda la página (p. ej. un 404). */
  as?: "h1" | "h2";
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  as: Heading = "h2",
}: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-[400px] flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-[10px] bg-muted">
        <Icon className="size-[22px]" aria-hidden="true" />
      </div>
      <Heading className="mt-1 text-lg font-semibold">{title}</Heading>
      {description && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
