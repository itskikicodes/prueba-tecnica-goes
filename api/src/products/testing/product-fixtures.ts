import { SubCategory } from '../../categories/entities/sub-category.entity';
import { Product } from '../entities/product.entity';

export function makeSubCategory(code = 'BEB-AGU', categoryCode = 'BEB') {
  return Object.assign(new SubCategory(), { code, categoryCode });
}

export function makeProduct(overrides: Partial<Product> = {}): Product {
  const subCategory = overrides.subCategory ?? makeSubCategory();
  return Object.assign(new Product(), {
    id: 1,
    sourceId: 102,
    upcCode: '010433218194',
    upcDescription: 'Agua Mineral 1.5L',
    subCategoryCode: subCategory.code,
    subCategory,
    dateAdded: new Date('2026-03-10T15:20:00.000Z'),
    updatedDate: new Date('2026-04-02T18:45:00.000Z'),
    addedBy: 'mrivera',
    modifiedBy: 'mrivera',
    ...overrides,
  });
}
