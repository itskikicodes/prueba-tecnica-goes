import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/common/configure-app';

/**
 * Levanta la aplicación completa contra la base de DATABASE_URL (api/.env).
 * Solo lee: GET /health ejecuta un SELECT 1.
 */
describe('Aplicación (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ bodyParser: false });
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health responde 200 sin token con la base conectada', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);
    expect(response.body).toMatchObject({
      status: 'ok',
      api: 'ok',
      database: 'ok',
    });
  });

  it('las rutas protegidas piden token', async () => {
    await request(app.getHttpServer()).get('/products').expect(401);
  });
});
