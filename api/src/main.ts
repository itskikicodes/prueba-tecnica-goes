import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { buildValidationPipe } from './common/validation-pipe';
import { setupSwagger } from './swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Solo el Front puede llamar a la API desde el navegador. Con una lista,
  // los orígenes que no coinciden no reciben encabezados CORS.
  app.enableCors({ origin: [config.getOrThrow<string>('CORS_ORIGIN')] });
  app.useGlobalPipes(buildValidationPipe());
  setupSwagger(app);

  await app.listen(config.get<string>('PORT') ?? 3000);
}
void bootstrap();
