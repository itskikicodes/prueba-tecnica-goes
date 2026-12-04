import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FindOptionsWhere } from 'typeorm';
import { CategoriesService, CATEGORY_NOT_FOUND } from './categories.service';
import { Category } from './entities/category.entity';
import { SubCategory } from './entities/sub-category.entity';

/**
 * Query builder simulado: cada método encadenable se devuelve a sí mismo y
 * `getRawMany` responde las filas que indique la prueba.
 */
function fakeQueryBuilder<Row>() {
  const builder = {
    leftJoin: jest.fn(),
    select: jest.fn(),
    addSelect: jest.fn(),
    where: jest.fn(),
    groupBy: jest.fn(),
    addGroupBy: jest.fn(),
    orderBy: jest.fn(),
    getRawMany: jest.fn<Promise<Row[]>, []>(),
  };
  for (const method of [
    builder.leftJoin,
    builder.select,
    builder.addSelect,
    builder.where,
    builder.groupBy,
    builder.addGroupBy,
    builder.orderBy,
  ]) {
    method.mockReturnValue(builder);
  }
  return builder;
}

describe('CategoriesService', () => {
  let service: CategoriesService;
  const categoryRows = fakeQueryBuilder<{
    code: string;
    subCategoryCount: string;
    productCount: string;
  }>();
  const subCategoryRows = fakeQueryBuilder<{
    code: string;
    categoryCode: string;
    productCount: string;
  }>();
  const categories = {
    createQueryBuilder: jest.fn(() => categoryRows),
    existsBy: jest.fn<Promise<boolean>, [FindOptionsWhere<Category>]>(),
  };
  const subCategories = {
    createQueryBuilder: jest.fn(() => subCategoryRows),
  };

  beforeEach(async () => {
    categoryRows.getRawMany.mockReset();
    subCategoryRows.getRawMany.mockReset();
    categories.existsBy.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: getRepositoryToken(Category), useValue: categories },
        { provide: getRepositoryToken(SubCategory), useValue: subCategories },
      ],
    }).compile();
    service = moduleRef.get(CategoriesService);
  });

  it('lista las categorías ordenadas por código, con sus conteos como números', async () => {
    categoryRows.getRawMany.mockResolvedValue([
      { code: 'BEB', subCategoryCount: '4', productCount: '38' },
      { code: 'LAC', subCategoryCount: '3', productCount: '0' },
    ]);
    await expect(service.findAll()).resolves.toEqual([
      { code: 'BEB', subCategoryCount: 4, productCount: 38 },
      { code: 'LAC', subCategoryCount: 3, productCount: 0 },
    ]);
    expect(categoryRows.orderBy).toHaveBeenCalledWith('category.code', 'ASC');
  });

  it('lista las subcategorías de una categoría con su conteo de productos', async () => {
    categories.existsBy.mockResolvedValue(true);
    subCategoryRows.getRawMany.mockResolvedValue([
      { code: 'BEB-AGU', categoryCode: 'BEB', productCount: '10' },
      { code: 'BEB-ENE', categoryCode: 'BEB', productCount: '7' },
    ]);
    await expect(service.findSubCategories('BEB')).resolves.toEqual([
      { code: 'BEB-AGU', categoryCode: 'BEB', productCount: 10 },
      { code: 'BEB-ENE', categoryCode: 'BEB', productCount: 7 },
    ]);
    expect(subCategoryRows.where).toHaveBeenCalledWith(
      'subCategory.categoryCode = :categoryCode',
      { categoryCode: 'BEB' },
    );
  });

  it('devuelve una lista vacía si la categoría no tiene subcategorías', async () => {
    categories.existsBy.mockResolvedValue(true);
    subCategoryRows.getRawMany.mockResolvedValue([]);
    await expect(service.findSubCategories('BEB')).resolves.toEqual([]);
  });

  it('responde 404 si la categoría no existe', async () => {
    categories.existsBy.mockResolvedValue(false);
    const result = service.findSubCategories('XXX');
    await expect(result).rejects.toThrow(NotFoundException);
    await expect(result).rejects.toThrow(CATEGORY_NOT_FOUND);
    expect(subCategoryRows.getRawMany).not.toHaveBeenCalled();
  });
});
