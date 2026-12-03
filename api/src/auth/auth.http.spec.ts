import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppController } from '../app.controller';
import { AppService } from '../app.service';
import { configureApp } from '../common/configure-app';
import { User, UserRole } from '../users/entities/user.entity';
import { AuthModule } from './auth.module';
import { makeUser, TEST_JWT_SECRET } from './testing/auth-test-utils';

/**
 * Prueba la autenticación por HTTP con el AuthModule real (guards globales,
 * ValidationPipe, JwtModule), simulando solo el repositorio de usuarios.
 */

const USERS = [
  makeUser({ id: 1 }),
  makeUser({
    id: 2,
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: UserRole.MANAGER,
  }),
];

function readAccessToken(body: unknown): string {
  if (
    typeof body === 'object' &&
    body !== null &&
    'accessToken' in body &&
    typeof body.accessToken === 'string'
  ) {
    return body.accessToken;
  }
  throw new Error(`Respuesta sin accessToken: ${JSON.stringify(body)}`);
}

describe('Autenticación (HTTP)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({ JWT_SECRET: TEST_JWT_SECRET, JWT_EXPIRES_IN: '1h' })],
        }),
        AuthModule,
      ],
      controllers: [AppController],
      providers: [AppService],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue({
        findOneBy: ({ username }: Pick<User, 'username'>) =>
          Promise.resolve(USERS.find((u) => u.username === username) ?? null),
      })
      .compile();

    app = moduleRef.createNestApplication({ bodyParser: false });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const login = (body: object) =>
    request(app.getHttpServer()).post('/auth/login').send(body);

  async function tokenFor(username: string, password: string) {
    const response = await login({ username, password }).expect(200);
    return readAccessToken(response.body);
  }

  describe('POST /auth/login', () => {
    it('devuelve 200 con accessToken', async () => {
      const response = await login({
        username: 'admin@prueba.local',
        password: 'Admin123!',
      }).expect(200);
      const body: unknown = response.body;
      expect(
        typeof body === 'object' && body !== null && Object.keys(body),
      ).toEqual(['accessToken']);
      expect(readAccessToken(response.body).split('.')).toHaveLength(3);
    });

    it('devuelve 400 si faltan los campos', async () => {
      const response = await login({}).expect(400);
      expect(response.body).toEqual({
        statusCode: 400,
        message: ['username es obligatorio', 'password es obligatorio'],
        error: 'Bad Request',
      });
    });

    it('devuelve 400 si los campos no son texto', async () => {
      const response = await login({ username: 1, password: true }).expect(400);
      expect(response.body).toMatchObject({
        message: ['username debe ser texto', 'password debe ser texto'],
      });
    });

    it('devuelve 400 si un campo supera su largo máximo', async () => {
      const response = await login({
        username: 'a'.repeat(101),
        password: 'Admin123!',
      }).expect(400);
      expect(response.body).toMatchObject({
        message: ['username admite como máximo 100 caracteres'],
      });
    });

    it('devuelve 400 con campos que el DTO no declara', async () => {
      const response = await login({
        username: 'admin@prueba.local',
        password: 'Admin123!',
        role: 'admin',
      }).expect(400);
      expect(response.body).toEqual({
        statusCode: 400,
        error: 'Bad Request',
        message: ['El campo role no está permitido'],
      });
    });

    it('devuelve el mismo 401 con contraseña incorrecta o usuario inexistente', async () => {
      const wrongPassword = await login({
        username: 'admin@prueba.local',
        password: 'incorrecta',
      }).expect(401);
      const unknownUser = await login({
        username: 'nadie@prueba.local',
        password: 'incorrecta',
      }).expect(401);

      expect(wrongPassword.body).toEqual({
        statusCode: 401,
        message: ['Credenciales incorrectas'],
        error: 'Unauthorized',
      });
      expect(unknownUser.body).toEqual(wrongPassword.body);
    });

    it('no existe como GET con las credenciales en la URL', async () => {
      await request(app.getHttpServer())
        .get('/auth/login?username=admin@prueba.local&password=Admin123!')
        .expect(404);
    });
  });

  describe('errores del body', () => {
    it('responde 400 en español con JSON mal formado', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"username":')
        .expect(400);
      expect(response.body).toEqual({
        statusCode: 400,
        error: 'Bad Request',
        message: ['El cuerpo de la petición no es un JSON válido'],
      });
    });

    it('responde 413 en español con un body demasiado grande', async () => {
      const response = await login({
        username: 'a'.repeat(200_000),
        password: 'x',
      }).expect(413);
      expect(response.body).toMatchObject({
        message: ['El cuerpo de la petición es demasiado grande'],
      });
    });
  });

  describe('GET / (pública)', () => {
    it('responde sin token', async () => {
      await request(app.getHttpServer()).get('/').expect(200);
    });
  });

  describe('GET /auth/admin-probe (solo admin)', () => {
    const probe = () => request(app.getHttpServer()).get('/auth/admin-probe');

    it('devuelve 401 sin token', async () => {
      const response = await probe().expect(401);
      expect(response.body).toMatchObject({
        message: ['Falta el token de acceso'],
      });
    });

    it('devuelve 401 con un token inválido', async () => {
      const response = await probe()
        .set('Authorization', 'Bearer no.es.un-token')
        .expect(401);
      expect(response.body).toMatchObject({
        message: ['Token inválido o vencido'],
      });
    });

    it('devuelve 403 a un manager', async () => {
      const token = await tokenFor('manager@prueba.local', 'Manager123!');
      const response = await probe()
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
      expect(response.body).toEqual({
        statusCode: 403,
        message: ['No tienes permiso para esta acción'],
        error: 'Forbidden',
      });
    });

    it('devuelve 200 a un admin con los datos del token', async () => {
      const token = await tokenFor('admin@prueba.local', 'Admin123!');
      const response = await probe()
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(response.body).toEqual({
        message: 'Acceso de admin confirmado',
        user: { id: 1, username: 'admin@prueba.local', role: 'admin' },
      });
    });
  });
});
