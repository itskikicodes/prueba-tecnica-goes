/** Columnas del CSV, en orden. */
export const CSV_COLUMNS = [
  'Id',
  'UpcDescription',
  'UpcCode',
  'CategoryCode',
  'SubCategoryCode',
  'DateAdded',
  'UpdatedDate',
  'AddedBy',
  'ModifiedBy',
] as const;

export type CsvColumn = (typeof CSV_COLUMNS)[number];

/** Línea del archivo, tal como se leyó. */
export interface SourceLine {
  /** Línea física en el archivo; la cabecera es la línea 1. */
  lineNumber: number;
  rawLine: string;
}

/** Fila válida, ya corregida, lista para cargarse como producto. */
export interface ProductRow extends SourceLine {
  sourceId: number | null;
  upcCode: string;
  upcDescription: string | null;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: Date;
  updatedDate: Date;
  addedBy: string;
  modifiedBy: string;
  corrections: string[];
  warnings: string[];
}
