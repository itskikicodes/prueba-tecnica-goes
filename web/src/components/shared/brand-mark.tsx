import { cn } from "@/lib/utils";

/** Logo del catálogo: barras de un código de barras sobre un cuadrado. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-white",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="size-[56%]"
      >
        <path d="M4 6v12M7.5 6v12M10 6v12M13.5 6v12M17 6v12M20 6v12" />
      </svg>
    </div>
  );
}
