import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FindManyOptions, FindOptionsWhere } from 'typeorm';
import { CategoriesService, CATEGORY_NOT_FOUND } from './categories.service';
import { Category } from './entities/category.entity';
import { SubCategory } from './entities/sub-category.entity';

function category(code: string): Category {
  return Object.assign(new Category(), { code });
}

function subCategory(code: string, categoryCode: string): SubCategory {
  return Object.assign(new SubCategory(), { code, categoryCode });
}

describe('CategoriesService', () => {
  let service: CategoriesService;
  const categories = {
    find: jest.fn<Promise<Category[]>, [FindManyOptions<Category>]>(),
    existsBy: jest.fn<Promise<boolean>, [FindOptionsWhere<Category>]>(),
  };
  const subCategories = {
    find: jest.fn<Promise<SubCategory[]>, [FindManyOptions<SubCategory>]>(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: getRepositoryToken(Category), useValue: categories },
        { provide: getRepositoryToken(SubCategory), useValue: subCategories },
      ],
    }).compile();
    service = moduleRef.get(CategoriesService);
  });

  it('lista las categorías ordenadas por código', async () => {
    categories.find.mockResolvedValue([category('BEB'), category('LAC')]);
    await expect(service.findAll()).resolves.toEqual([
      { code: 'BEB' },
      { code: 'LAC' },
    ]);
    expect(categories.find).toHaveBeenCalledWith({ order: { code: 'ASC' } });
  });

  it('lista las subcategorías de una categoría', async () => {
    categories.existsBy.mockResolvedValue(true);
    subCategories.find.mockResolvedValue([
      subCategory('BEB-AGU', 'BEB'),
      subCategory('BEB-ENE', 'BEB'),
    ]);
    await expect(service.findSubCategories('BEB')).resolves.toEqual([
      { code: 'BEB-AGU', categoryCode: 'BEB' },
      { code: 'BEB-ENE', categoryCode: 'BEB' },
    ]);
    expect(subCategories.find).toHaveBeenCalledWith({
      where: { categoryCode: 'BEB' },
      order: { code: 'ASC' },
    });
  });

  it('devuelve una lista vacía si la categoría no tiene subcategorías', async () => {
    categories.existsBy.mockResolvedValue(true);
    subCategories.find.mockResolvedValue([]);
    await expect(service.findSubCategories('BEB')).resolves.toEqual([]);
  });

  it('responde 404 si la categoría no existe', async () => {
    categories.existsBy.mockResolvedValue(false);
    const result = service.findSubCategories('XXX');
    await expect(result).rejects.toThrow(NotFoundException);
    await expect(result).rejects.toThrow(CATEGORY_NOT_FOUND);
    expect(subCategories.find).not.toHaveBeenCalled();
  });
});
