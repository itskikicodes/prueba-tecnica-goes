import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  DeleteResult,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  QueryFailedError,
} from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { Category } from '../categories/entities/category.entity';
import { SubCategory } from '../categories/entities/sub-category.entity';
import { ListProductsQueryDto } from './dto/list-products-query.dto';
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
    findAndCount: jest.fn<
      Promise<[Product[], number]>,
      [FindManyOptions<Product>]
    >(),
    findOne: jest.fn<Promise<Product | null>, [FindOneOptions<Product>]>(),
    save: jest.fn<Promise<Product>, [Product]>(),
    delete: jest.fn<Promise<DeleteResult>, [FindOptionsWhere<Product>]>(),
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
    function query(
      overrides: Partial<ListProductsQueryDto> = {},
    ): ListProductsQueryDto {
      return Object.assign(new ListProductsQueryDto(), overrides);
    }

    it('devuelve la página pedida con su subcategoría, ordenada por id', async () => {
      products.findAndCount.mockResolvedValue([
        [
          makeProduct(),
          makeProduct({
            id: 2,
            subCategory: makeSubCategory('LAC-LEC', 'LAC'),
          }),
        ],
        25,
      ]);

      const result = await service.findAll(query({ page: 2, limit: 10 }));

      expect(products.findAndCount).toHaveBeenCalledWith({
        where: {},
        relations: { subCategory: true },
        order: { id: 'ASC' },
        skip: 10,
        take: 10,
      });
      expect(
        result.items.map((p) => [p.id, p.categoryCode, p.subCategoryCode]),
      ).toEqual([
        [1, 'BEB', 'BEB-AGU'],
        [2, 'LAC', 'LAC-LEC'],
      ]);
      expect(result).toMatchObject({
        total: 25,
        page: 2,
        limit: 10,
        totalPages: 3,
      });
    });

    it('usa página 1 y 10 por página si no se indican', async () => {
      products.findAndCount.mockResolvedValue([[], 0]);

      const result = await service.findAll(query());

      expect(products.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 0, take: 10 }),
      );
      expect(result).toEqual({
        items: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });
    });

    it('aplica los filtros de categoría, subcategoría y UPC', async () => {
      products.findAndCount.mockResolvedValue([[], 0]);

      await service.findAll(
        query({
          category: 'LAC',
          subcategory: 'LAC-LEC',
          upc: '010433218194',
        }),
      );

      expect(products.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            subCategory: { categoryCode: 'LAC' },
            subCategoryCode: 'LAC-LEC',
            upcCode: '010433218194',
          },
        }),
      );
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

  describe('update', () => {
    const existing = () =>
      makeProduct({
        id: 21,
        sourceId: 102,
        addedBy: 'mrivera',
        modifiedBy: 'mrivera',
      });

    /** findOne responde según la consulta: por id o por UPC. */
    function mockFindOne(byId: Product | null, byUpc: Product | null) {
      products.findOne.mockImplementation((options) =>
        Promise.resolve(
          options.where && 'upcCode' in options.where ? byUpc : byId,
        ),
      );
    }

    it('reemplaza los datos editables y conserva dateAdded, addedBy y sourceId', async () => {
      mockFindOne(existing(), null);

      const result = await service.update(
        21,
        input({
          upcCode: '000000000999',
          upcDescription: 'Leche',
          categoryCode: 'LAC',
          subCategoryCode: 'LAC-LEC',
        }),
        'admin@prueba.local',
      );

      expect(result).toEqual({
        id: 21,
        upcCode: '000000000999',
        upcDescription: 'Leche',
        categoryCode: 'LAC',
        subCategoryCode: 'LAC-LEC',
        dateAdded: '2026-03-10T15:20:00Z',
        updatedDate: NOW_ISO,
        addedBy: 'mrivera',
        modifiedBy: 'admin@prueba.local',
        sourceId: 102,
      });
      const [saved] = products.save.mock.calls[0];
      expect(saved.subCategoryCode).toBe('LAC-LEC');
      expect(saved.subCategory.code).toBe('LAC-LEC');
      expect(saved.updatedDate).toEqual(new Date('2026-12-03T10:20:30.000Z'));
      expect(saved.dateAdded).toEqual(new Date('2026-03-10T15:20:00.000Z'));
    });

    it('permite conservar el UPC del mismo producto', async () => {
      mockFindOne(existing(), existing());
      await expect(
        service.update(
          21,
          input({ upcCode: '010433218194' }),
          'admin@prueba.local',
        ),
      ).resolves.toMatchObject({ upcCode: '010433218194' });
    });

    it('responde 409 si otro producto usa el UPC', async () => {
      mockFindOne(existing(), makeProduct({ id: 99 }));
      const error = await rejection(
        service.update(21, input(), 'admin@prueba.local'),
      );
      expect(error).toBeInstanceOf(ConflictException);
      expect(products.save).not.toHaveBeenCalled();
    });

    it('responde 409 si la base rechaza el UPC por una petición simultánea', async () => {
      mockFindOne(existing(), null);
      products.save.mockRejectedValue(uniqueViolation('uq_products_upc_code'));
      await expect(
        service.update(21, input(), 'admin@prueba.local'),
      ).rejects.toThrow(ConflictException);
    });

    it('responde 404 si el producto no existe, antes de validar el body', async () => {
      mockFindOne(null, null);
      const error = await rejection(
        service.update(999, input({ categoryCode: 'XXX' }), 'admin'),
      );
      expect(error).toBeInstanceOf(NotFoundException);
      expect(categories.findCategory).not.toHaveBeenCalled();
    });

    it('responde 400 si la subcategoría no pertenece a la categoría', async () => {
      mockFindOne(existing(), null);
      await expect(
        service.update(
          21,
          input({ categoryCode: 'BEB', subCategoryCode: 'LAC-LEC' }),
          'admin@prueba.local',
        ),
      ).rejects.toThrow(BadRequestException);
      expect(products.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('elimina el producto', async () => {
      products.delete.mockResolvedValue({ raw: [], affected: 1 });
      await expect(service.remove(21)).resolves.toBeUndefined();
      expect(products.delete).toHaveBeenCalledWith({ id: 21 });
    });

    it('responde 404 si no existe', async () => {
      products.delete.mockResolvedValue({ raw: [], affected: 0 });
      const error = await rejection(service.remove(999));
      expect(error).toBeInstanceOf(NotFoundException);
      expect(error).toHaveProperty('message', PRODUCT_NOT_FOUND);
    });

    it('responde 404 sin consultar la base con un id fuera de rango', async () => {
      await expect(service.remove(99_999_999_999)).rejects.toThrow(
        NotFoundException,
      );
      expect(products.delete).not.toHaveBeenCalled();
    });
  });
});
