import { formatCount, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface CategorySummary {
  code: string;
  subCategoryCount: number;
  productCount: number;
}

interface CategoryListProps {
  categories: CategorySummary[];
  selected: string | undefined;
  onSelect: (code: string) => void;
}

export function CategoryList({ categories, selected, onSelect }: CategoryListProps) {
  return (
    <section
      aria-label="Categorías"
      className="flex flex-1 basis-[300px] flex-col gap-0.5 rounded-[14px] border p-2 shadow-xs"
    >
      {categories.map(({ code, subCategoryCount, productCount }) => {
        const active = code === selected;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(code)}
            className={cn(
              "flex min-h-13 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted",
              active && "bg-muted",
            )}
          >
            <span
              className={cn(
                "flex h-7 w-10 items-center justify-center rounded-md bg-muted text-xs font-semibold",
                active && "bg-primary text-primary-foreground",
              )}
            >
              {code}
            </span>
            <span className="flex flex-1 flex-col gap-px">
              <span className="text-sm font-medium">Categoría {code}</span>
              <span className="text-[13px] text-muted-foreground">
                {pluralize(subCategoryCount, "subcategoría", "subcategorías")}
              </span>
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">
              <span className="sr-only">Productos: </span>
              {formatCount(productCount)}
            </span>
          </button>
        );
      })}
    </section>
  );
}
