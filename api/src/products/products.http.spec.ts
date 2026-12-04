import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthModule } from '../auth/auth.module';
import { JwtPayload } from '../auth/jwt-payload';
import { TEST_JWT_SECRET } from '../auth/testing/auth-test-utils';
import { CategoriesModule } from '../categories/categories.module';
import { CategoriesService } from '../categories/categories.service';
import { CategoryResponseDto } from '../categories/dto/category-response.dto';
import { SubCategoryResponseDto } from '../categories/dto/sub-category-response.dto';
import { Category } from '../categories/entities/category.entity';
import { SubCategory } from '../categories/entities/sub-category.entity';
import { configureApp } from '../common/configure-app';
import { User, UserRole } from '../users/entities/user.entity';
import { ListProductsQueryDto } from './dto/list-products-query.dto';
import { PaginatedProductsResponseDto } from './dto/paginated-products-response.dto';
import { ProductInputDto } from './dto/product-input.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { Product } from './entities/product.entity';
import { ProductsModule } from './products.module';
import { ProductsService } from './products.service';

/**
 * Permisos y validación por HTTP con los módulos reales (guards globales,
 * pipe, filtro de errores), simulando los servicios: no usa la base.
 */

const PRODUCT: ProductResponseDto = {
  id: 1,
  upcCode: '010433218194',
  upcDescription: 'Agua Mineral 1.5L',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
  dateAdded: '2026-03-10T15:20:00Z',
  updatedDate: '2026-04-02T18:45:00Z',
  addedBy: 'mrivera',
  modifiedBy: 'mrivera',
  sourceId: 102,
};

const VALID_BODY = {
  upcCode: '000000000123',
  upcDescription: 'Nuevo',
  categoryCode: 'BEB',
  subCategoryCode: 'BEB-AGU',
};

type Method = 'get' | 'post' | 'put' | 'delete';

interface Route {
  method: Method;
  path: string;
  adminOnly: boolean;
  okStatus: number;
}

const ROUTES: Route[] = [
  { method: 'get', path: '/products', adminOnly: false, okStatus: 200 },
  { method: 'get', path: '/products/1', adminOnly: false, okStatus: 200 },
  { method: 'post', path: '/products', adminOnly: true, okStatus: 201 },
  { method: 'put', path: '/products/1', adminOnly: true, okStatus: 200 },
  { method: 'delete', path: '/products/1', adminOnly: true, okStatus: 204 },
  { method: 'get', path: '/categories', adminOnly: false, okStatus: 200 },
  {
    method: 'get',
    path: '/categories/BEB/subcategories',
    adminOnly: false,
    okStatus: 200,
  },
];

describe('Productos y categorías (HTTP)', () => {
  let app: INestApplication<App>;
  let tokens: Record<UserRole, string>;

  const productsService = {
    findAll: jest.fn<
      Promise<PaginatedProductsResponseDto>,
      [ListProductsQueryDto]
    >(),
    findOne: jest.fn<Promise<ProductResponseDto>, [number]>(),
    create: jest.fn<Promise<ProductResponseDto>, [ProductInputDto, string]>(),
    update: jest.fn<
      Promise<ProductResponseDto>,
      [number, ProductInputDto, string]
    >(),
    remove: jest.fn<Promise<void>, [number]>(),
  };
  const categoriesService = {
    findAll: jest.fn<Promise<CategoryResponseDto[]>, []>(),
    findSubCategories: jest.fn<Promise<SubCategoryResponseDto[]>, [string]>(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({ JWT_SECRET: TEST_JWT_SECRET, JWT_EXPIRES_IN: '1h' })],
        }),
        AuthModule,
        CategoriesModule,
        ProductsModule,
      ],
    })
      .overrideProvider(ProductsService)
      .useValue(productsService)
      .overrideProvider(CategoriesService)
      .useValue(categoriesService)
      .overrideProvider(getRepositoryToken(Product))
      .useValue({})
      .overrideProvider(getRepositoryToken(Category))
      .useValue({})
      .overrideProvider(getRepositoryToken(SubCategory))
      .useValue({})
      .overrideProvider(getRepositoryToken(User))
      .useValue({})
      .compile();

    app = moduleRef.createNestApplication({ bodyParser: false });
    configureApp(app);
    await app.init();

    const jwt = moduleRef.get(JwtService);
    const sign = (payload: JwtPayload) => jwt.sign(payload);
    tokens = {
      [UserRole.ADMIN]: sign({
        sub: 1,
        username: 'admin@prueba.local',
        role: UserRole.ADMIN,
      }),
      [UserRole.MANAGER]: sign({
        sub: 2,
        username: 'manager@prueba.local',
        role: UserRole.MANAGER,
      }),
    };
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    productsService.findAll.mockResolvedValue({
      items: [PRODUCT],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
    productsService.findOne.mockResolvedValue(PRODUCT);
    productsService.create.mockResolvedValue(PRODUCT);
    productsService.update.mockResolvedValue(PRODUCT);
    productsService.remove.mockResolvedValue(undefined);
    categoriesService.findAll.mockResolvedValue([
      { code: 'BEB', subCategoryCount: 1, productCount: 1 },
    ]);
    categoriesService.findSubCategories.mockResolvedValue([
      { code: 'BEB-AGU', categoryCode: 'BEB', productCount: 1 },
    ]);
  });

  function send(route: Pick<Route, 'method' | 'path'>, role?: UserRole) {
    const server = request(app.getHttpServer());
    let test = server[route.method](route.path);
    if (role) {
      test = test.set('Authorization', `Bearer ${tokens[role]}`);
    }
    return route.method === 'post' || route.method === 'put'
      ? test.send(VALID_BODY)
      : test;
  }

  const allServiceCalls = () =>
    [...Object.values(productsService), ...Object.values(categoriesService)]
      .map((fn) => fn.mock.calls.length)
      .reduce((a, b) => a + b, 0);

  describe.each(ROUTES)('$method $path', (route) => {
    it('responde 401 sin token', async () => {
      const response = await send(route).expect(401);
      expect(response.body).toEqual({
        statusCode: 401,
        error: 'Unauthorized',
        message: ['Falta el token de acceso'],
      });
      expect(allServiceCalls()).toBe(0);
    });

    it(`responde ${route.adminOnly ? '403' : route.okStatus} al manager`, async () => {
      if (route.adminOnly) {
        const response = await send(route, UserRole.MANAGER).expect(403);
        expect(response.body).toEqual({
          statusCode: 403,
          error: 'Forbidden',
          message: ['No tienes permiso para esta acción'],
        });
        expect(allServiceCalls()).toBe(0);
      } else {
        await send(route, UserRole.MANAGER).expect(route.okStatus);
      }
    });

    it(`responde ${route.okStatus} al admin`, async () => {
      await send(route, UserRole.ADMIN).expect(route.okStatus);
    });
  });

  describe('respuestas correctas', () => {
    it('POST devuelve 201 con el producto y pasa el usuario del token', async () => {
      const response = await send(
        { method: 'post', path: '/products' },
        UserRole.ADMIN,
      ).expect(201);
      expect(response.body).toEqual(PRODUCT);
      expect(productsService.create).toHaveBeenCalledWith(
        VALID_BODY,
        'admin@prueba.local',
      );
    });

    it('PUT pasa el id numérico, el body y el usuario del token', async () => {
      await send({ method: 'put', path: '/products/1' }, UserRole.ADMIN);
      expect(productsService.update).toHaveBeenCalledWith(
        1,
        VALID_BODY,
        'admin@prueba.local',
      );
    });

    it('DELETE devuelve 204 sin body', async () => {
      const response = await send(
        { method: 'delete', path: '/products/1' },
        UserRole.ADMIN,
      ).expect(204);
      expect(response.text).toBe('');
      expect(productsService.remove).toHaveBeenCalledWith(1);
    });
  });

  describe('validación', () => {
    const post = (body: string | object) =>
      request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${tokens[UserRole.ADMIN]}`)
        .set('Content-Type', 'application/json')
        .send(body);

    async function expectBadRequest(body: string | object, message: string[]) {
      const response = await post(body).expect(400);
      expect(response.body).toEqual({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
      expect(productsService.create).not.toHaveBeenCalled();
    }

    it('rechaza los campos de auditoría en el body', async () => {
      await expectBadRequest(
        {
          ...VALID_BODY,
          dateAdded: '2020-01-01T00:00:00Z',
          addedBy: 'otro',
          updatedDate: '2020-01-01T00:00:00Z',
          modifiedBy: 'otro',
        },
        [
          'El campo dateAdded no está permitido',
          'El campo addedBy no está permitido',
          'El campo updatedDate no está permitido',
          'El campo modifiedBy no está permitido',
        ],
      );
    });

    it('rechaza un body vacío con un mensaje por campo obligatorio', async () => {
      await expectBadRequest({}, [
        'upcCode es obligatorio',
        'categoryCode es obligatorio',
        'subCategoryCode es obligatorio',
      ]);
    });

    it.each([
      ['número', 10433218194, 'upcCode debe ser texto'],
      [
        '11 dígitos',
        '10433218194',
        'upcCode debe tener exactamente 12 dígitos',
      ],
      [
        'notación científica',
        '4.24E+11',
        'upcCode debe tener exactamente 12 dígitos',
      ],
      [
        'una letra',
        '32871O122691',
        'upcCode debe tener exactamente 12 dígitos',
      ],
      [
        'espacios',
        ' 863794026546 ',
        'upcCode debe tener exactamente 12 dígitos',
      ],
    ])('rechaza un UPC con %s', async (_, upcCode, message) => {
      await expectBadRequest({ ...VALID_BODY, upcCode }, [message]);
    });

    it('acepta upcDescription null', async () => {
      await post({ ...VALID_BODY, upcDescription: null }).expect(201);
    });

    it('rechaza una descripción de más de 255 caracteres', async () => {
      await expectBadRequest(
        { ...VALID_BODY, upcDescription: 'a'.repeat(256) },
        ['upcDescription admite como máximo 255 caracteres'],
      );
    });

    it('rechaza el JSON mal formado', async () => {
      await expectBadRequest('{"upcCode":', [
        'El cuerpo de la petición no es un JSON válido',
      ]);
    });

    it('responde 403 al manager antes de validar el body', async () => {
      await request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${tokens[UserRole.MANAGER]}`)
        .send({ addedBy: 'otro' })
        .expect(403);
    });

    it.each(['abc', '1.5', '-1'])('rechaza el id "%s" con 400', async (id) => {
      const response = await request(app.getHttpServer())
        .get(`/products/${id}`)
        .set('Authorization', `Bearer ${tokens[UserRole.MANAGER]}`)
        .expect(400);
      expect(response.body).toMatchObject({
        message: ['El id debe ser un número entero positivo'],
      });
      expect(productsService.findOne).not.toHaveBeenCalled();
    });

    it('responde 404 en español en una ruta inexistente', async () => {
      const response = await request(app.getHttpServer())
        .get('/products/1/delete')
        .set('Authorization', `Bearer ${tokens[UserRole.ADMIN]}`)
        .expect(404);
      expect(response.body).toMatchObject({
        message: ['Ruta no encontrada: GET /products/1/delete'],
      });
    });
  });

  describe('filtros y paginación del listado', () => {
    function list(query: string) {
      return request(app.getHttpServer())
        .get(`/products${query}`)
        .set('Authorization', `Bearer ${tokens[UserRole.MANAGER]}`);
    }

    it('usa página 1 y 10 por página si no se indican', async () => {
      await list('').expect(200);
      expect(productsService.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, limit: 10 }),
      );
    });

    it('pasa los filtros al servicio, con page y limit como números', async () => {
      await list(
        '?q=leche&category=LAC&subcategory=LAC-LEC&upc=010433218194&page=2&limit=20',
      ).expect(200);
      expect(productsService.findAll).toHaveBeenCalledWith(
        expect.objectContaining({
          q: 'leche',
          category: 'LAC',
          subcategory: 'LAC-LEC',
          upc: '010433218194',
          page: 2,
          limit: 20,
        }),
      );
    });

    it.each([
      ['?page=0', 'page debe ser mayor o igual a 1'],
      ['?page=abc', 'page debe ser un número entero'],
      ['?limit=0', 'limit debe ser mayor o igual a 1'],
      ['?limit=1001', 'limit debe ser menor o igual a 1000'],
      ['?limit=1.5', 'limit debe ser un número entero'],
      ['?upc=123', 'upc debe tener exactamente 12 dígitos'],
      ['?foo=1', 'El campo foo no está permitido'],
    ])('rechaza %s con 400', async (query, message) => {
      const response = await list(query).expect(400);
      expect(response.body).toMatchObject({ message: [message] });
      expect(productsService.findAll).not.toHaveBeenCalled();
    });

    it('responde con el formato paginado', async () => {
      const response = await list('').expect(200);
      expect(response.body).toEqual({
        items: [PRODUCT],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });
});
