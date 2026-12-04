import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const VARIANTS = {
  /** Categoría destacada (detalle). */
  solid: "default",
  /** Categoría en listados. */
  muted: "secondary",
  /** Subcategoría. */
  outline: "outline",
} as const;

interface CodeBadgeProps {
  children: React.ReactNode;
  variant?: keyof typeof VARIANTS;
  /** Fuente monoespaciada, para códigos UPC. */
  mono?: boolean;
  className?: string;
}

/** Badge para códigos de categoría, subcategoría o UPC. */
export function CodeBadge({
  children,
  variant = "muted",
  mono,
  className,
}: CodeBadgeProps) {
  return (
    <Badge
      variant={VARIANTS[variant]}
      className={cn(mono && "font-mono", className)}
    >
      {children}
    </Badge>
  );
}
