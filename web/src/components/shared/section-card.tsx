import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title: string;
  description?: string;
  /** Algo junto al título, p. ej. un badge "Solo lectura". */
  badge?: ReactNode;
  /** `muted`: fondo gris, para bloques de solo lectura dentro de un formulario. */
  variant?: "default" | "muted";
  children: ReactNode;
  className?: string;
}

/** Tarjeta con título y descripción: secciones del detalle y del formulario. */
export function SectionCard({
  title,
  description,
  badge,
  variant = "default",
  children,
  className,
}: SectionCardProps) {
  return (
    <Card
      className={cn(
        "gap-5 rounded-[14px] shadow-xs ring-border [--card-spacing:--spacing(6)]",
        variant === "muted" && "bg-neutral-50 shadow-none",
        className,
      )}
    >
      <CardHeader className="gap-1.5">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base leading-none font-semibold">
            <h2>{title}</h2>
          </CardTitle>
          {badge}
        </div>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
