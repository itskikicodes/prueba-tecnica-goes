import { parseCsvLine } from '../csv/parse-csv-line';
import { parseDate } from './parse-date';
import { CSV_COLUMNS, ProductRow, SourceLine } from './product-row';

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
    return { ok: false, reason: (error as Error).message };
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

  const value = Object.fromEntries(
    CSV_COLUMNS.map((column, i) => {
      const trimmed = fields[i].trim();
      if (trimmed !== fields[i]) {
        corrections.push(`Espacios alrededor de ${column}`);
      }
      return [column, trimmed];
    }),
  ) as Record<(typeof CSV_COLUMNS)[number], string>;

  const upperCode = (column: 'CategoryCode' | 'SubCategoryCode'): string => {
    const upper = value[column].toUpperCase();
    if (upper !== value[column]) {
      corrections.push(`${column} en minúsculas: se pasó a mayúsculas`);
    }
    return upper;
  };
  const categoryCode = upperCode('CategoryCode');
  const subCategoryCode = upperCode('SubCategoryCode');

  if (!UPC_PATTERN.test(value.UpcCode)) {
    reasons.push(`UpcCode "${value.UpcCode}" no tiene exactamente 12 dígitos`);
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

  const readDate = (column: 'DateAdded' | 'UpdatedDate'): Date | null => {
    const parsed = parseDate(value[column]);
    if (!parsed) {
      reasons.push(`${column} "${value[column]}" no es una fecha válida`);
      return null;
    }
    if (parsed.format === 'dmy') {
      corrections.push(
        `${column} en formato dd/mm/yyyy HH:mm: se interpretó en UTC`,
      );
    }
    return parsed.date;
  };
  const dateAdded = readDate('DateAdded');
  const updatedDate = readDate('UpdatedDate');

  if (reasons.length > 0 || !dateAdded || !updatedDate) {
    return { ok: false, reason: reasons.join('; ') };
  }

  if (updatedDate < dateAdded) {
    warnings.push('UpdatedDate anterior a DateAdded');
  }

  let sourceId: number | null = null;
  if (/^\d+$/.test(value.Id)) {
    sourceId = Number(value.Id);
  } else {
    warnings.push(`Id "${value.Id}" no es numérico: source_id queda vacío`);
  }

  return {
    ok: true,
    row: {
      ...line,
      sourceId,
      upcCode: value.UpcCode,
      upcDescription: value.UpcDescription === '' ? null : value.UpcDescription,
      categoryCode,
      subCategoryCode,
      dateAdded,
      updatedDate,
      addedBy: value.AddedBy,
      modifiedBy: value.ModifiedBy,
      corrections,
      warnings,
    },
  };
}
