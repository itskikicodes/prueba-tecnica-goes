import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { Product } from './entities/product.entity';
import { PRODUCT_NOT_FOUND, ProductsService } from './products.service';
import { makeProduct, makeSubCategory } from './testing/product-fixtures';

describe('ProductsService', () => {
  let service: ProductsService;
  const products = {
    find: jest.fn<Promise<Product[]>, [FindManyOptions<Product>]>(),
    findOne: jest.fn<Promise<Product | null>, [FindOneOptions<Product>]>(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: products },
      ],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  describe('findAll', () => {
    it('lista los productos con su subcategoría, ordenados por id', async () => {
      products.find.mockResolvedValue([
        makeProduct(),
        makeProduct({ id: 2, subCategory: makeSubCategory('LAC-LEC', 'LAC') }),
      ]);

      const result = await service.findAll();

      expect(products.find).toHaveBeenCalledWith({
        relations: { subCategory: true },
        order: { id: 'ASC' },
      });
      expect(
        result.map((p) => [p.id, p.categoryCode, p.subCategoryCode]),
      ).toEqual([
        [1, 'BEB', 'BEB-AGU'],
        [2, 'LAC', 'LAC-LEC'],
      ]);
    });
  });

  describe('findOne', () => {
    it('devuelve el producto con el formato de la API', async () => {
      products.findOne.mockResolvedValue(
        makeProduct({
          dateAdded: new Date('2026-03-10T15:20:00.123Z'),
          sourceId: null,
          upcDescription: null,
        }),
      );

      await expect(service.findOne(1)).resolves.toEqual({
        id: 1,
        upcCode: '010433218194',
        upcDescription: null,
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-AGU',
        dateAdded: '2026-03-10T15:20:00Z',
        updatedDate: '2026-04-02T18:45:00Z',
        addedBy: 'mrivera',
        modifiedBy: 'mrivera',
        sourceId: null,
      });
      expect(products.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { subCategory: true },
      });
    });

    it('responde 404 si no existe', async () => {
      products.findOne.mockResolvedValue(null);
      const result = service.findOne(999);
      await expect(result).rejects.toThrow(NotFoundException);
      await expect(result).rejects.toThrow(PRODUCT_NOT_FOUND);
    });

    it.each([0, 2_147_483_648, 99_999_999_999])(
      'responde 404 sin consultar la base con id %d fuera de rango',
      async (id) => {
        await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
        expect(products.findOne).not.toHaveBeenCalled();
      },
    );
  });
});
