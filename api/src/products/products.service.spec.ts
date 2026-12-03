import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions, QueryFailedError } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { Category } from '../categories/entities/category.entity';
import { SubCategory } from '../categories/entities/sub-category.entity';
import { ProductInputDto } from './dto/product-input.dto';
import { Product } from './entities/product.entity';
import {
  PRODUCT_NOT_FOUND,
  ProductsService,
  UPC_ALREADY_EXISTS,
} from './products.service';
import { makeProduct, makeSubCategory } from './testing/product-fixtures';

const NOW = new Date('2026-12-03T10:20:30.456Z');
const NOW_ISO = '2026-12-03T10:20:30Z';

function input(overrides: Partial<ProductInputDto> = {}): ProductInputDto {
  return Object.assign(new ProductInputDto(), {
    upcCode: '000000000123',
    upcDescription: 'Producto nuevo',
    categoryCode: 'BEB',
    subCategoryCode: 'BEB-AGU',
    ...overrides,
  });
}

function uniqueViolation(constraint: string): QueryFailedError {
  return new QueryFailedError(
    'INSERT ...',
    [],
    Object.assign(new Error('duplicate key'), { code: '23505', constraint }),
  );
}

/** Error que lanza una promesa, para revisar su tipo y su respuesta. */
async function rejection(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => {
      throw new Error('Se esperaba un error');
    },
    (error: unknown) => error,
  );
}

describe('ProductsService', () => {
  let service: ProductsService;
  const products = {
    find: jest.fn<Promise<Product[]>, [FindManyOptions<Product>]>(),
    findOne: jest.fn<Promise<Product | null>, [FindOneOptions<Product>]>(),
    save: jest.fn<Promise<Product>, [Product]>(),
  };
  const categories = {
    findCategory: jest.fn<Promise<Category | null>, [string]>(),
    findSubCategory: jest.fn<Promise<SubCategory | null>, [string]>(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: NOW });

    // Por defecto: BEB y BEB-AGU existen, el UPC está libre y save asigna id.
    categories.findCategory.mockImplementation((code) =>
      Promise.resolve(
        ['BEB', 'LAC'].includes(code)
          ? Object.assign(new Category(), { code })
          : null,
      ),
    );
    categories.findSubCategory.mockImplementation((code) =>
      Promise.resolve(
        code === 'BEB-AGU'
          ? makeSubCategory('BEB-AGU', 'BEB')
          : code === 'LAC-LEC'
            ? makeSubCategory('LAC-LEC', 'LAC')
            : null,
      ),
    );
    products.findOne.mockResolvedValue(null);
    products.save.mockImplementation((product) =>
      Promise.resolve(Object.assign(product, { id: product.id ?? 500 })),
    );

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: products },
        { provide: CategoriesService, useValue: categories },
      ],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  afterEach(() => {
    jest.useRealTimers();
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
      const error = await rejection(service.findOne(999));
      expect(error).toBeInstanceOf(NotFoundException);
      expect(error).toHaveProperty('message', PRODUCT_NOT_FOUND);
    });

    it.each([0, 2_147_483_648, 99_999_999_999])(
      'responde 404 sin consultar la base con id %d fuera de rango',
      async (id) => {
        await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
        expect(products.findOne).not.toHaveBeenCalled();
      },
    );
  });

  describe('create', () => {
    it('guarda el producto con la auditoría del token y la hora del servidor', async () => {
      const result = await service.create(input(), 'admin@prueba.local');

      expect(products.save).toHaveBeenCalledWith(
        expect.objectContaining({
          sourceId: null,
          upcCode: '000000000123',
          upcDescription: 'Producto nuevo',
          subCategoryCode: 'BEB-AGU',
          dateAdded: new Date('2026-12-03T10:20:30.000Z'),
          updatedDate: new Date('2026-12-03T10:20:30.000Z'),
          addedBy: 'admin@prueba.local',
          modifiedBy: 'admin@prueba.local',
        }),
      );
      expect(result).toEqual({
        id: 500,
        upcCode: '000000000123',
        upcDescription: 'Producto nuevo',
        categoryCode: 'BEB',
        subCategoryCode: 'BEB-AGU',
        dateAdded: NOW_ISO,
        updatedDate: NOW_ISO,
        addedBy: 'admin@prueba.local',
        modifiedBy: 'admin@prueba.local',
        sourceId: null,
      });
    });

    it.each([
      ['vacía', ''],
      ['con solo espacios', '   '],
      ['ausente', undefined],
      ['null', null],
    ])('guarda la descripción %s como null', async (_, upcDescription) => {
      const result = await service.create(
        input({ upcDescription }),
        'admin@prueba.local',
      );
      expect(result.upcDescription).toBeNull();
    });

    it('quita los espacios alrededor de la descripción', async () => {
      const result = await service.create(
        input({ upcDescription: '  Agua  ' }),
        'admin@prueba.local',
      );
      expect(result.upcDescription).toBe('Agua');
    });

    it('busca el UPC repetido con el valor de la API', async () => {
      await service.create(input(), 'admin@prueba.local');
      expect(products.findOne).toHaveBeenCalledWith({
        where: { upcCode: '000000000123' },
        select: { id: true },
      });
    });

    it('responde 409 si el UPC ya existe', async () => {
      products.findOne.mockResolvedValue(makeProduct({ id: 7 }));
      const error = await rejection(
        service.create(input(), 'admin@prueba.local'),
      );
      expect(error).toBeInstanceOf(ConflictException);
      expect(error).toHaveProperty('message', UPC_ALREADY_EXISTS);
      expect(products.save).not.toHaveBeenCalled();
    });

    it('responde 409 si la base rechaza el UPC por una petición simultánea', async () => {
      products.save.mockRejectedValue(uniqueViolation('uq_products_upc_code'));
      const error = await rejection(
        service.create(input(), 'admin@prueba.local'),
      );
      expect(error).toBeInstanceOf(ConflictException);
      expect(error).toHaveProperty('message', UPC_ALREADY_EXISTS);
    });

    it('deja pasar otros errores de la base', async () => {
      const otherError = uniqueViolation('otra_restriccion');
      products.save.mockRejectedValue(otherError);
      await expect(service.create(input(), 'admin@prueba.local')).rejects.toBe(
        otherError,
      );
    });

    describe('categoría y subcategoría', () => {
      async function reasons(overrides: Partial<ProductInputDto>) {
        const error = await rejection(
          service.create(input(overrides), 'admin@prueba.local'),
        );
        expect(error).toBeInstanceOf(BadRequestException);
        expect(products.save).not.toHaveBeenCalled();
        return error instanceof BadRequestException
          ? error.getResponse()
          : undefined;
      }

      it('responde 400 si la categoría no existe', async () => {
        await expect(reasons({ categoryCode: 'XXX' })).resolves.toMatchObject({
          message: ['La categoría XXX no existe'],
        });
      });

      it('responde 400 si la subcategoría no existe', async () => {
        await expect(
          reasons({ subCategoryCode: 'BEB-XXX' }),
        ).resolves.toMatchObject({
          message: ['La subcategoría BEB-XXX no existe'],
        });
      });

      it('informa los dos motivos si no existe ninguna', async () => {
        await expect(
          reasons({ categoryCode: 'XXX', subCategoryCode: 'XXX-YYY' }),
        ).resolves.toMatchObject({
          message: [
            'La categoría XXX no existe',
            'La subcategoría XXX-YYY no existe',
          ],
        });
      });

      it('responde 400 si la subcategoría no pertenece a la categoría', async () => {
        await expect(
          reasons({ categoryCode: 'BEB', subCategoryCode: 'LAC-LEC' }),
        ).resolves.toMatchObject({
          message: ['La subcategoría LAC-LEC no pertenece a la categoría BEB'],
        });
      });

      it('valida la categoría antes que el UPC', async () => {
        products.findOne.mockResolvedValue(makeProduct({ id: 7 }));
        await reasons({ categoryCode: 'XXX' });
      });
    });
  });
});
