import { RowValidation, validateRow } from './validate-row';

const DATES = '2026-03-10T15:20:00Z,2026-04-02T18:45:00Z';

function validate(rawLine: string): RowValidation {
  return validateRow({ lineNumber: 2, rawLine });
}

function expectValid(rawLine: string) {
  const result = validate(rawLine);
  if (!result.ok) {
    throw new Error(`Se esperaba válida, se rechazó: ${result.reason}`);
  }
  return result.row;
}

function expectRejected(rawLine: string): string {
  const result = validate(rawLine);
  if (result.ok) {
    throw new Error('Se esperaba rechazada, resultó válida');
  }
  return result.reason;
}

describe('validateRow', () => {
  describe('filas válidas', () => {
    it('convierte una fila correcta sin correcciones', () => {
      const rawLine = `102,Agua Mineral 1.5L,010433218194,BEB,BEB-AGU,${DATES},mrivera,acastro`;
      const row = expectValid(rawLine);
      expect(row).toEqual({
        lineNumber: 2,
        rawLine,
        sourceId: 102,
        upcCode: '010433218194',
        upcDescription: 'Agua Mineral 1.5L',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-AGU',
        dateAdded: new Date('2026-03-10T15:20:00Z'),
        updatedDate: new Date('2026-04-02T18:45:00Z'),
        addedBy: 'mrivera',
        modifiedBy: 'acastro',
        corrections: [],
        warnings: [],
      });
    });

    it('acepta la descripción vacía como null', () => {
      const row = expectValid(
        `111,,276483503059,SNK,SNK-NUE,${DATES},jlopez,jlopez`,
      );
      expect(row.upcDescription).toBeNull();
      expect(row.corrections).toEqual([]);
    });

    it('acepta descripciones entre comillas sin contarlas como corrección', () => {
      const row = expectValid(
        `110,"Agua ""Premium"" Alcalina 600ml",525534192835,BEB,BEB-AGU,${DATES},a,a`,
      );
      expect(row.upcDescription).toBe('Agua "Premium" Alcalina 600ml');
      expect(row.corrections).toEqual([]);
    });
  });

  describe('correcciones', () => {
    it('quita espacios alrededor de los valores', () => {
      const row = expectValid(
        `107,Pan Integral 600g, 863794026546 ,PAN,PAN-MOL,${DATES},jlopez,jlopez`,
      );
      expect(row.upcCode).toBe('863794026546');
      expect(row.corrections).toEqual(['Espacios alrededor de UpcCode']);
    });

    it('pasa los códigos a mayúsculas', () => {
      const row = expectValid(
        `108,Yogur Bebible Fresa 1L,235116155942,lac,lac-yog,${DATES},a,a`,
      );
      expect(row.categoryCode).toBe('LAC');
      expect(row.subCategoryCode).toBe('LAC-YOG');
      expect(row.corrections).toHaveLength(2);
    });

    it('une la descripción partida por una coma sin comillas', () => {
      const row = expectValid(
        `118,Cereal Maíz Azucarado 500g, Pack 2,930103105183,SNK,SNK-GAL,${DATES},a,a`,
      );
      expect(row.upcDescription).toBe('Cereal Maíz Azucarado 500g, Pack 2');
      expect(row.upcCode).toBe('930103105183');
      expect(row.corrections).toContain(
        'UpcDescription con coma sin comillas: se unió la descripción',
      );
    });

    it('interpreta dd/mm/yyyy HH:mm en UTC', () => {
      const row = expectValid(
        '116,Croissant,489638346573,PAN,PAN-DUL,15/03/2026 10:00,2026-04-02T18:45:00Z,a,a',
      );
      expect(row.dateAdded).toEqual(new Date('2026-03-15T10:00:00Z'));
      expect(row.corrections).toEqual([
        'DateAdded en formato dd/mm/yyyy HH:mm: se interpretó en UTC',
      ]);
    });
  });

  describe('advertencias', () => {
    it('advierte si UpdatedDate es anterior a DateAdded y carga la fila', () => {
      const row = expectValid(
        '117,Bebida,871331509834,BEB,BEB-ENE,2026-06-20T10:00:00Z,2026-01-05T09:00:00Z,a,b',
      );
      expect(row.warnings).toEqual(['UpdatedDate anterior a DateAdded']);
    });
  });

  describe('rechazos', () => {
    it.each([
      ['11 dígitos', '10433218194'],
      ['notación científica', '4.24E+11'],
      ['una letra', '32871O122691'],
      ['13 dígitos', '0104332181940'],
      ['vacío', ''],
    ])('rechaza un UPC con %s', (_, upc) => {
      expect(
        expectRejected(`1,Producto,${upc},BEB,BEB-AGU,${DATES},a,a`),
      ).toContain('no tiene exactamente 12 dígitos');
    });

    it('rechaza la Categoría vacía', () => {
      expect(
        expectRejected(`113,Toallas,451462704829,,LIM-PAP,${DATES},a,a`),
      ).toBe('CategoryCode vacía');
    });

    it('rechaza la SubCategoría vacía', () => {
      expect(expectRejected(`114,Nachos,814893252886,SNK,,${DATES},a,a`)).toBe(
        'SubCategoryCode vacía',
      );
    });

    it('rechaza una SubCategoría de otra Categoría', () => {
      expect(
        expectRejected(`112,Leche,166978480180,BEB,LAC-LEC,${DATES},a,a`),
      ).toBe('SubCategoryCode LAC-LEC no pertenece a CategoryCode BEB');
    });

    it('rechaza un prefijo sin guion', () => {
      expect(
        expectRejected(`1,X,166978480180,BEB,BEBAGU,${DATES},a,a`),
      ).toContain('no pertenece');
    });

    it('rechaza una fecha que no existe en el calendario', () => {
      expect(
        expectRejected(
          '115,Pan,911718227828,PAN,PAN-DUL,2026-02-30T10:00:00Z,2026-04-02T18:45:00Z,a,a',
        ),
      ).toBe('DateAdded "2026-02-30T10:00:00Z" no es una fecha válida');
    });

    it('reúne todos los motivos de la fila', () => {
      expect(expectRejected('1,X,123,,,ayer,hoy,a,a').split('; ')).toEqual([
        'UpcCode "123" no tiene exactamente 12 dígitos',
        'CategoryCode vacía',
        'SubCategoryCode vacía',
        'DateAdded "ayer" no es una fecha válida',
        'UpdatedDate "hoy" no es una fecha válida',
      ]);
    });

    it('rechaza filas con columnas de menos', () => {
      expect(expectRejected('1,X,123456789012,BEB')).toBe(
        'Se esperaban 9 columnas y hay 4',
      );
    });

    it('rechaza comillas sin cerrar', () => {
      expect(expectRejected(`1,"X,123456789012,BEB,BEB-A,${DATES},a,a`)).toBe(
        'Comillas sin cerrar',
      );
    });
  });
});
