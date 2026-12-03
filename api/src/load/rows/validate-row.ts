import { parseCsvLine } from '../csv/parse-csv-line';
import { parseDate } from './parse-date';
import { CSV_COLUMNS, CsvColumn, ProductRow, SourceLine } from './product-row';

export type RowValidation =
  { ok: true; row: ProductRow } | { ok: false; reason: string };

const UPC_PATTERN = /^\d{12}$/;

/**
 * Reglas que dependen de una sola fila (docs/decisiones-tecnicas.md, "Carga
 * inicial"). Corrige lo que es seguro y rechaza lo ambiguo; reúne todos los
 * motivos de rechazo de la fila, no solo el primero.
 */
export function validateRow(line: SourceLine): RowValidation {
  let fields: string[];
  try {
    fields = parseCsvLine(line.rawLine);
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : String(error),
    };
  }

  const corrections: string[] = [];
  const warnings: string[] = [];
  const reasons: string[] = [];

  if (fields.length < CSV_COLUMNS.length) {
    return {
      ok: false,
      reason: `Se esperaban ${CSV_COLUMNS.length} columnas y hay ${fields.length}`,
    };
  }
  if (fields.length > CSV_COLUMNS.length) {
    // Una coma sin comillas en la descripción la parte en varias columnas.
    const extra = fields.length - CSV_COLUMNS.length;
    fields = [
      fields[0],
      fields.slice(1, 2 + extra).join(','),
      ...fields.slice(2 + extra),
    ];
    corrections.push(
      'UpcDescription con coma sin comillas: se unió la descripción',
    );
  }

  const trimmed = CSV_COLUMNS.map((column, i) => {
    const value = fields[i].trim();
    if (value !== fields[i]) {
      corrections.push(`Espacios alrededor de ${column}`);
    }
    return value;
  });
  const [
    id,
    upcDescription,
    upcCode,
    rawCategoryCode,
    rawSubCategoryCode,
    rawDateAdded,
    rawUpdatedDate,
    addedBy,
    modifiedBy,
  ] = trimmed;

  const upperCode = (column: CsvColumn, value: string): string => {
    const upper = value.toUpperCase();
    if (upper !== value) {
      corrections.push(`${column} en minúsculas: se pasó a mayúsculas`);
    }
    return upper;
  };
  const categoryCode = upperCode('CategoryCode', rawCategoryCode);
  const subCategoryCode = upperCode('SubCategoryCode', rawSubCategoryCode);

  if (!UPC_PATTERN.test(upcCode)) {
    reasons.push(`UpcCode "${upcCode}" no tiene exactamente 12 dígitos`);
  }
  if (categoryCode === '') {
    reasons.push('CategoryCode vacía');
  }
  if (subCategoryCode === '') {
    reasons.push('SubCategoryCode vacía');
  }
  if (
    categoryCode !== '' &&
    subCategoryCode !== '' &&
    !subCategoryCode.startsWith(`${categoryCode}-`)
  ) {
    reasons.push(
      `SubCategoryCode ${subCategoryCode} no pertenece a CategoryCode ${categoryCode}`,
    );
  }

  const readDate = (column: CsvColumn, value: string): Date | null => {
    const parsed = parseDate(value);
    if (!parsed) {
      reasons.push(`${column} "${value}" no es una fecha válida`);
      return null;
    }
    if (parsed.format === 'dmy') {
      corrections.push(
        `${column} en formato dd/mm/yyyy HH:mm: se interpretó en UTC`,
      );
    }
    return parsed.date;
  };
  const dateAdded = readDate('DateAdded', rawDateAdded);
  const updatedDate = readDate('UpdatedDate', rawUpdatedDate);

  if (reasons.length > 0 || !dateAdded || !updatedDate) {
    return { ok: false, reason: reasons.join('; ') };
  }

  if (updatedDate < dateAdded) {
    warnings.push('UpdatedDate anterior a DateAdded');
  }

  let sourceId: number | null = null;
  if (/^\d+$/.test(id)) {
    sourceId = Number(id);
  } else {
    warnings.push(`Id "${id}" no es numérico: source_id queda vacío`);
  }

  return {
    ok: true,
    row: {
      ...line,
      sourceId,
      upcCode,
      upcDescription: upcDescription === '' ? null : upcDescription,
      categoryCode,
      subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy,
      modifiedBy,
      corrections,
      warnings,
    },
  };
}
