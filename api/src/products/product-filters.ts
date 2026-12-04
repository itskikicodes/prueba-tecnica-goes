import { FindOptionsWhere, Raw } from 'typeorm';
import { ListProductsQueryDto } from './dto/list-products-query.dto';
import { Product } from './entities/product.entity';

// Vocales con tilde y la ñ, para buscar sin distinguir tildes. Se compara en
// minúsculas, así que basta con las minúsculas.
const ACCENTED = 'áàäâéèëêíìïîóòöôúùüûñ';
const PLAIN = 'aaaaeeeeiiiioooouuuun';

/** Escapa los comodines de LIKE para que el texto se busque literal. */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Condiciones de búsqueda de GET /products a partir de sus filtros. */
export function buildProductFilters({
  q,
  category,
  subcategory,
  upc,
}: Pick<
  ListProductsQueryDto,
  'q' | 'category' | 'subcategory' | 'upc'
>): FindOptionsWhere<Product> {
  const where: FindOptionsWhere<Product> = {};

  const search = q?.trim();
  if (search) {
    where.upcDescription = Raw(
      (column) =>
        `translate(lower(${column}), '${ACCENTED}', '${PLAIN}') LIKE translate(lower(:search), '${ACCENTED}', '${PLAIN}')`,
      { search: `%${escapeLike(search)}%` },
    );
  }
  if (subcategory) {
    where.subCategoryCode = subcategory;
  }
  if (category) {
    where.subCategory = { categoryCode: category };
  }
  if (upc) {
    where.upcCode = upc;
  }
  return where;
}
