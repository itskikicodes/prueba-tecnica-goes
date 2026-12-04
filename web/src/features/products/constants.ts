/** Productos por página por defecto en el listado. */
export const PRODUCTS_PAGE_SIZE = 10;

/** Máximo que acepta la API: muestra el catálogo completo en una página. */
export const PRODUCTS_PAGE_SIZE_ALL = 1000;

/** Opciones del selector "Mostrar" de la paginación. */
export const PRODUCTS_PAGE_SIZE_OPTIONS = [
  { value: 10, label: "10" },
  { value: 20, label: "20" },
  { value: 50, label: "50" },
  { value: PRODUCTS_PAGE_SIZE_ALL, label: "Todos" },
] as const;

/** Texto para productos sin descripción (la API la admite vacía). */
export const NO_DESCRIPTION = "Sin descripción";

/** Singular y plural para contadores. */
export const PRODUCT_LABEL = ["producto", "productos"] as const;
