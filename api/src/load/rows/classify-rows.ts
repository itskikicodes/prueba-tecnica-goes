import { LoadRejectionStatus } from '../entities/load-rejection.entity';
import { ProductRow, SourceLine } from './product-row';
import { validateRow } from './validate-row';

export interface RejectedRow extends SourceLine {
  /** El `Id` tal como venía en la línea. */
  sourceId: string | null;
  status: LoadRejectionStatus;
  reason: string;
}

export interface Classification {
  products: ProductRow[];
  rejections: RejectedRow[];
}

/**
 * Aplica las reglas entre filas, en el orden del archivo:
 * - Fila idéntica a otra anterior: duplicada.
 * - Reglas de una sola fila (validateRow).
 * - UPC repetido: se queda la primera fila; las siguientes se rechazan.
 * - SubCategoría que ya existe con otra Categoría, en la base o en una fila
 *   anterior: se rechaza.
 *
 * @param existingSubCategories SubCategorías que ya están en la base,
 *   código → código de su Categoría.
 */
export function classifyRows(
  lines: SourceLine[],
  existingSubCategories: ReadonlyMap<string, string> = new Map(),
): Classification {
  const products: ProductRow[] = [];
  const rejections: RejectedRow[] = [];

  const firstLineByRaw = new Map<string, number>();
  const lineByUpc = new Map<string, number>();
  const categoryBySubCategory = new Map(existingSubCategories);

  const reject = (
    line: SourceLine,
    status: LoadRejectionStatus,
    reason: string,
  ) => {
    rejections.push({
      ...line,
      sourceId: rawSourceId(line.rawLine),
      status,
      reason,
    });
  };

  for (const line of lines) {
    const identicalTo = firstLineByRaw.get(line.rawLine);
    if (identicalTo !== undefined) {
      reject(
        line,
        LoadRejectionStatus.DUPLICATE,
        `Fila idéntica a la línea ${identicalTo}`,
      );
      continue;
    }
    firstLineByRaw.set(line.rawLine, line.lineNumber);

    const result = validateRow(line);
    if (!result.ok) {
      reject(line, LoadRejectionStatus.REJECTED, result.reason);
      continue;
    }
    const row = result.row;

    const upcLine = lineByUpc.get(row.upcCode);
    if (upcLine !== undefined) {
      reject(
        line,
        LoadRejectionStatus.REJECTED,
        `UpcCode ${row.upcCode} repetido: ya se cargó en la línea ${upcLine}`,
      );
      continue;
    }

    const knownCategory = categoryBySubCategory.get(row.subCategoryCode);
    if (knownCategory !== undefined && knownCategory !== row.categoryCode) {
      reject(
        line,
        LoadRejectionStatus.REJECTED,
        `SubCategoryCode ${row.subCategoryCode} ya existe con CategoryCode ${knownCategory}`,
      );
      continue;
    }

    lineByUpc.set(row.upcCode, row.lineNumber);
    categoryBySubCategory.set(row.subCategoryCode, row.categoryCode);
    products.push(row);
  }

  return { products, rejections };
}

/** Primer campo de la línea, sin interpretar: se guarda como texto. */
function rawSourceId(rawLine: string): string | null {
  const id = rawLine.split(',', 1)[0].trim();
  return id === '' ? null : id.slice(0, 50);
}
