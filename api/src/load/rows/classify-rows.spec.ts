import { LoadRejectionStatus } from '../entities/load-rejection.entity';
import { classifyRows } from './classify-rows';
import { SourceLine } from './product-row';

const DATES = '2026-03-10T15:20:00Z,2026-04-02T18:45:00Z';

function lines(...rawLines: string[]): SourceLine[] {
  return rawLines.map((rawLine, i) => ({ lineNumber: i + 2, rawLine }));
}

function row(id: string, upc: string, category: string, sub: string) {
  return `${id},Producto ${id},${upc},${category},${sub},${DATES},a,a`;
}

describe('classifyRows', () => {
  it('carga las filas válidas en el orden del archivo', () => {
    const result = classifyRows(
      lines(
        row('1', '111111111111', 'BEB', 'BEB-AGU'),
        row('2', '222222222222', 'LAC', 'LAC-LEC'),
      ),
    );
    expect(result.products.map((p) => p.lineNumber)).toEqual([2, 3]);
    expect(result.rejections).toEqual([]);
  });

  it('marca como duplicada una fila idéntica a otra', () => {
    const repeated = row('2', '222222222222', 'LAC', 'LAC-LEC');
    const result = classifyRows(
      lines(repeated, row('3', '333333333333', 'LAC', 'LAC-LEC'), repeated),
    );
    expect(result.products).toHaveLength(2);
    expect(result.rejections).toEqual([
      {
        lineNumber: 4,
        rawLine: repeated,
        sourceId: '2',
        status: LoadRejectionStatus.DUPLICATE,
        reason: 'Fila idéntica a la línea 2',
      },
    ]);
  });

  it('marca como duplicada una fila idéntica aunque la primera se haya rechazado', () => {
    const invalid = row('9', '123', 'BEB', 'BEB-AGU');
    const result = classifyRows(lines(invalid, invalid));
    expect(result.rejections.map((r) => r.status)).toEqual([
      LoadRejectionStatus.REJECTED,
      LoadRejectionStatus.DUPLICATE,
    ]);
  });

  it('carga la primera fila con un UPC y rechaza las siguientes', () => {
    const result = classifyRows(
      lines(
        row('9', '731135748917', 'BEB', 'BEB-JUG'),
        row('101', '731135748917', 'BEB', 'BEB-JUG'),
      ),
    );
    expect(result.products.map((p) => p.sourceId)).toEqual([9]);
    expect(result.rejections).toEqual([
      expect.objectContaining({
        lineNumber: 3,
        sourceId: '101',
        status: LoadRejectionStatus.REJECTED,
        reason: 'UpcCode 731135748917 repetido: ya se cargó en la línea 2',
      }),
    ]);
  });

  it('compara el UPC después de corregir espacios', () => {
    const result = classifyRows(
      lines(
        row('1', '863794026546', 'PAN', 'PAN-MOL'),
        row('2', ' 863794026546 ', 'PAN', 'PAN-MOL'),
      ),
    );
    expect(result.rejections[0].reason).toContain('repetido');
  });

  it('no cuenta como UPC repetido el de una fila rechazada', () => {
    const result = classifyRows(
      lines(
        row('1', '444444444444', '', 'BEB-AGU'),
        row('2', '444444444444', 'BEB', 'BEB-AGU'),
      ),
    );
    expect(result.products.map((p) => p.sourceId)).toEqual([2]);
  });

  it('carga dos productos distintos con el mismo Id', () => {
    const result = classifyRows(
      lines(
        row('50', '779694383828', 'BEB', 'BEB-ENE'),
        row('50', '641395376723', 'BEB', 'BEB-JUG'),
      ),
    );
    expect(result.products.map((p) => p.sourceId)).toEqual([50, 50]);
  });

  it('rechaza una SubCategoría que ya existe en la base con otra Categoría', () => {
    const result = classifyRows(
      lines(row('1', '555555555555', 'BEB', 'BEB-AGU')),
      new Map([['BEB-AGU', 'OTRA']]),
    );
    expect(result.products).toEqual([]);
    expect(result.rejections[0].reason).toBe(
      'SubCategoryCode BEB-AGU ya existe con CategoryCode OTRA',
    );
  });

  it('acepta una SubCategoría que ya existe con la misma Categoría', () => {
    const result = classifyRows(
      lines(row('1', '555555555555', 'BEB', 'BEB-AGU')),
      new Map([['BEB-AGU', 'BEB']]),
    );
    expect(result.products).toHaveLength(1);
  });

  it('guarda el Id original como texto en los rechazos', () => {
    const result = classifyRows(lines(`,X,123,BEB,BEB-AGU,${DATES},a,a`));
    expect(result.rejections[0].sourceId).toBeNull();
  });
});
