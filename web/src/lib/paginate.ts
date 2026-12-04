export interface Page<T> {
  items: T[];
  /** Página actual (desde 1), ajustada al rango válido. */
  page: number;
  pageCount: number;
  total: number;
  /** Posición del primer elemento de la página (desde 1); 0 si no hay. */
  from: number;
  /** Posición del último elemento de la página; 0 si no hay. */
  to: number;
}

export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): Page<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);
  const start = (current - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);
  return {
    items: pageItems,
    page: current,
    pageCount,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + pageItems.length,
  };
}
