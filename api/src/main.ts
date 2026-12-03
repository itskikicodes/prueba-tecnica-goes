import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Solo el Front puede llamar a la API desde el navegador.
  app.enableCors({ origin: config.getOrThrow<string>('CORS_ORIGIN') });

  // Valida los body con los DTO; rechaza campos que el DTO no declara.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  setupSwagger(app);

  await app.listen(config.get<string>('PORT') ?? 3000);
}
void bootstrap();
