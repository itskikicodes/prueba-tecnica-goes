import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AuthModule } from '../auth/auth.module';
import { TEST_JWT_SECRET } from '../auth/testing/auth-test-utils';
import { configureApp } from '../common/configure-app';
import { User } from '../users/entities/user.entity';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

/**
 * GET /health por HTTP con los guards globales reales (debe ser pública),
 * simulando solo la consulta a la base.
 */

const TIMESTAMP = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;

/** Comprueba el contrato completo: mismos campos con 200 y con 503. */
function expectHealthBody(body: unknown, status: 'ok' | 'error'): void {
  expect(body).toMatchObject({ status, api: 'ok', database: status });
  if (typeof body !== 'object' || body === null || !('timestamp' in body)) {
    throw new Error(`Respuesta sin timestamp: ${JSON.stringify(body)}`);
  }
  expect(Object.keys(body)).toEqual(['status', 'api', 'database', 'timestamp']);
  expect(body.timestamp).toMatch(TIMESTAMP);
}

describe('Salud (HTTP)', () => {
  let app: INestApplication<App>;
  const dataSource = { query: jest.fn<Promise<unknown>, [string]>() };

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
      controllers: [HealthController],
      providers: [HealthService, { provide: DataSource, useValue: dataSource }],
    })
      .overrideProvider(getRepositoryToken(User))
      .useValue({ findOneBy: () => Promise.resolve(null) })
      .compile();

    app = moduleRef.createNestApplication({ bodyParser: false });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    dataSource.query.mockReset();
  });

  it('responde 200 sin token cuando la base contesta', async () => {
    dataSource.query.mockResolvedValue([{ '?column?': 1 }]);
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);
    expectHealthBody(response.body, 'ok');
  });

  it('responde 503 con el mismo formato cuando la base falla', async () => {
    dataSource.query.mockRejectedValue(new Error('connection refused'));
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(503);
    expectHealthBody(response.body, 'error');
  });

  it('ignora un token inválido: sigue siendo pública', async () => {
    dataSource.query.mockResolvedValue([]);
    await request(app.getHttpServer())
      .get('/health')
      .set('Authorization', 'Bearer no-es-un-jwt')
      .expect(200);
  });
});
