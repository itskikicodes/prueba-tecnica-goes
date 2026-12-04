import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './common/configure-app';
import { setupSwagger } from './swagger';

async function bootstrap() {
  // El parser de body lo registra configureApp, con los errores traducidos.
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const config = app.get(ConfigService);

  // Solo el Front puede llamar a la API desde el navegador. Con una lista,
  // los orígenes que no coinciden no reciben encabezados CORS.
  app.enableCors({ origin: [config.getOrThrow<string>('CORS_ORIGIN')] });
  configureApp(app);
  setupSwagger(app);

  await app.listen(config.get<string>('API_PORT') ?? 3000);
}
void bootstrap();
