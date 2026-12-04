import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { EntityManager, EntityTarget, ObjectLiteral } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { SubCategory } from '../categories/entities/sub-category.entity';
import dataSource from '../database/data-source';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';
import {
  LoadRejection,
  LoadRejectionStatus,
} from './entities/load-rejection.entity';
import { Classification, classifyRows } from './rows/classify-rows';
import { CSV_COLUMNS, SourceLine } from './rows/product-row';
import { SEED_USERS } from './seed-users';

/**
 * Carga inicial de data/productos.csv (HU-01). Uso: `pnpm load [ruta.csv]`.
 * Reglas en docs/decisiones-tecnicas.md, sección "Carga inicial".
 *
 * Es idempotente: todo ocurre en una transacción y solo se inserta lo que no
 * existe (ON CONFLICT DO NOTHING); nunca se sobrescribe.
 */

const DEFAULT_CSV = join(__dirname, '..', '..', '..', 'data', 'productos.csv');
// Marca de orden de bytes que algunos editores agregan al inicio del archivo.
const BOM = /^\uFEFF/;

interface TableResult {
  label: string;
  inserted: number;
  existing: number;
}

function readLines(path: string): { lines: SourceLine[]; blankLines: number } {
  const content = readFileSync(path, 'utf8').replace(BOM, '');
  const [header, ...rest] = content.split(/\r?\n/);

  const expectedHeader = CSV_COLUMNS.join(',');
  if (header.trim() !== expectedHeader) {
    throw new Error(
      `Cabecera inesperada en ${path}.\n  Esperada: ${expectedHeader}\n  Leída:    ${header}`,
    );
  }

  const lines: SourceLine[] = [];
  let blankLines = 0;
  rest.forEach((rawLine, i) => {
    if (rawLine.trim() === '') {
      blankLines++;
      return;
    }
    lines.push({ lineNumber: i + 2, rawLine });
  });
  // El salto de línea final del archivo no es una línea en blanco.
  if (content.endsWith('\n')) {
    blankLines--;
  }
  return { lines, blankLines };
}

/** Inserta con ON CONFLICT DO NOTHING y cuenta cuántas filas eran nuevas. */
async function insertMissing<T extends ObjectLiteral>(
  manager: EntityManager,
  label: string,
  entity: EntityTarget<T>,
  values: T[],
): Promise<TableResult> {
  const before = await manager.count(entity);
  if (values.length > 0) {
    await manager
      .createQueryBuilder()
      .insert()
      .into(entity)
      .values(values)
      .orIgnore()
      .execute();
  }
  const inserted = (await manager.count(entity)) - before;
  return { label, inserted, existing: values.length - inserted };
}

async function loadIntoDatabase(
  manager: EntityManager,
  { products, rejections }: Classification,
): Promise<TableResult[]> {
  const subCategories = new Map(
    products.map((p) => [p.subCategoryCode, p.categoryCode]),
  );
  const categories = new Set(subCategories.values());

  return [
    await insertMissing(
      manager,
      'Categorías',
      Category,
      [...categories].map((code) => manager.create(Category, { code })),
    ),
    await insertMissing(
      manager,
      'SubCategorías',
      SubCategory,
      [...subCategories].map(([code, categoryCode]) =>
        manager.create(SubCategory, { code, categoryCode }),
      ),
    ),
    await insertMissing(
      manager,
      'Productos',
      Product,
      products.map((p) =>
        manager.create(Product, {
          sourceId: p.sourceId,
          upcCode: p.upcCode,
          upcDescription: p.upcDescription,
          subCategoryCode: p.subCategoryCode,
          dateAdded: p.dateAdded,
          updatedDate: p.updatedDate,
          addedBy: p.addedBy,
          modifiedBy: p.modifiedBy,
        }),
      ),
    ),
    await insertMissing(
      manager,
      'Filas rechazadas',
      LoadRejection,
      rejections.map((r) =>
        manager.create(LoadRejection, {
          lineNumber: r.lineNumber,
          sourceId: r.sourceId,
          rawLine: r.rawLine,
          status: r.status,
          reason: r.reason,
        }),
      ),
    ),
    await insertMissing(
      manager,
      'Usuarios',
      User,
      SEED_USERS.map((u) => manager.create(User, u)),
    ),
  ];
}

function describeLine(line: {
  lineNumber: number;
  sourceId: number | string | null;
}): string {
  const id = line.sourceId === null ? 'sin Id' : `Id ${line.sourceId}`;
  return `línea ${line.lineNumber} (${id})`;
}

function printClassification(
  csvPath: string,
  totalLines: number,
  blankLines: number,
  { products, rejections }: Classification,
): void {
  const corrected = products.filter((p) => p.corrections.length > 0);
  const warned = products.filter((p) => p.warnings.length > 0);
  const rejected = rejections.filter(
    (r) => r.status === LoadRejectionStatus.REJECTED,
  );
  const duplicated = rejections.filter(
    (r) => r.status === LoadRejectionStatus.DUPLICATE,
  );

  console.log(`Carga inicial: ${relative(process.cwd(), csvPath)}`);
  console.log(`\nFilas leídas: ${totalLines}`);
  console.log(`  Productos válidos: ${products.length}`);
  console.log(`  Rechazadas:        ${rejected.length}`);
  console.log(`  Duplicadas:        ${duplicated.length}`);
  console.log(
    `  Corregidas:        ${corrected.length} (incluidas en válidos)`,
  );
  console.log(`  Con advertencias:  ${warned.length} (incluidas en válidos)`);
  if (blankLines > 0) {
    console.log(`  Líneas en blanco ignoradas: ${blankLines}`);
  }

  const section = (title: string, items: string[]) => {
    if (items.length === 0) return;
    console.log(`\n${title}:`);
    items.forEach((item) => console.log(`  ${item}`));
  };
  section(
    'Correcciones',
    corrected.map((p) => `${describeLine(p)}: ${p.corrections.join('; ')}`),
  );
  section(
    'Advertencias',
    warned.map((p) => `${describeLine(p)}: ${p.warnings.join('; ')}`),
  );
  section(
    'Rechazadas y duplicadas (se guardan en load_rejections)',
    rejections.map((r) => `${describeLine(r)} [${r.status}]: ${r.reason}`),
  );
}

function printResults(results: TableResult[]): void {
  console.log('\nEn la base (nuevas / ya existían):');
  const width = Math.max(...results.map((r) => r.label.length));
  for (const { label, inserted, existing } of results) {
    console.log(
      `  ${label.padEnd(width)}  ${String(inserted).padStart(4)} / ${existing}`,
    );
  }
}

async function main(): Promise<void> {
  const csvPath = process.argv[2] ?? DEFAULT_CSV;
  const { lines, blankLines } = readLines(csvPath);

  await dataSource.initialize();
  try {
    const results = await dataSource.transaction(async (manager) => {
      const existingSubCategories = new Map(
        (await manager.find(SubCategory)).map((s) => [s.code, s.categoryCode]),
      );
      const classification = classifyRows(lines, existingSubCategories);
      printClassification(csvPath, lines.length, blankLines, classification);
      return loadIntoDatabase(manager, classification);
    });
    printResults(results);
    console.log('\nCarga completada.');
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('\nLa carga falló; no se guardó ningún cambio.');
  console.error(error);
  process.exitCode = 1;
});
