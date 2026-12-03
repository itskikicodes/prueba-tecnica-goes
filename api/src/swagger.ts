import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const SWAGGER_PATH = 'docs';

/**
 * Documentación en /docs. El esquema Bearer permite probar las rutas
 * protegidas con el botón Authorize; cada ruta protegida lo declara con
 * @ApiBearerAuth().
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Catálogo de productos UPC')
    .setDescription(
      'API del catálogo de productos. Inicia sesión en `POST /auth/login`, ' +
        'copia el `accessToken` y pégalo en **Authorize** para usar las rutas protegidas.',
    )
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Token de `POST /auth/login`; vence en 1 hora.',
    })
    .build();

  SwaggerModule.setup(
    SWAGGER_PATH,
    app,
    () => SwaggerModule.createDocument(app, config),
    { swaggerOptions: { persistAuthorization: true } },
  );
}
