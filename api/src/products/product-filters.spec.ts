import { FindOperator } from 'typeorm';
import { buildProductFilters, escapeLike } from './product-filters';

describe('escapeLike', () => {
  it('escapa los comodines de LIKE y la barra invertida', () => {
    expect(escapeLike('50%_off\\')).toBe('50\\%\\_off\\\\');
  });

  it('deja igual el texto sin comodines', () => {
    expect(escapeLike('Leche Entera')).toBe('Leche Entera');
  });
});

describe('buildProductFilters', () => {
  it('sin filtros no agrega condiciones', () => {
    expect(buildProductFilters({})).toEqual({});
  });

  it('ignora una búsqueda vacía o solo con espacios', () => {
    expect(buildProductFilters({ q: '   ' })).toEqual({});
  });

  it('busca en la descripción sin distinguir mayúsculas ni tildes', () => {
    const where = buildProductFilters({ q: '  Azúcar 50% ' });
    const operator = where.upcDescription;

    expect(operator).toBeInstanceOf(FindOperator);
    if (!(operator instanceof FindOperator)) {
      return;
    }
    const sql = String(operator.getSql?.('"Product"."upc_description"'));
    expect(sql).toContain('translate(lower("Product"."upc_description")');
    expect(sql).toContain('LIKE translate(lower(:search)');
    expect(operator.objectLiteralParameters).toEqual({
      search: '%Azúcar 50\\%%',
    });
  });

  it('filtra por categoría a través de la subcategoría', () => {
    expect(buildProductFilters({ category: 'LAC' })).toEqual({
      subCategory: { categoryCode: 'LAC' },
    });
  });

  it('filtra por subcategoría y UPC exacto', () => {
    expect(
      buildProductFilters({ subcategory: 'LAC-LEC', upc: '010433218194' }),
    ).toEqual({ subCategoryCode: 'LAC-LEC', upcCode: '010433218194' });
  });
});
