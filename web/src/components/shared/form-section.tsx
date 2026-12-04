import type { ReactNode } from "react";

interface FormSectionProps {
  title: string;
  /** Algo junto al título, p. ej. un badge "Solo lectura". */
  badge?: ReactNode;
  children: ReactNode;
}

/** Grupo de campos dentro de un formulario de una sola tarjeta. */
export function FormSection({ title, badge, children }: FormSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        {badge}
      </div>
      {children}
    </section>
  );
}
