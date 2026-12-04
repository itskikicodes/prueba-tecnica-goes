import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const SWAGGER_PATH = 'docs';

/** Secciones de la documentación, en el orden en que se muestran. */
export const SWAGGER_TAGS = {
  auth: 'Autenticación',
  search: 'Búsqueda y filtros',
  products: 'Productos',
  categories: 'Categorías',
  status: 'Estado',
} as const;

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
    .addTag(
      SWAGGER_TAGS.auth,
      'Inicio de sesión: devuelve el token para Authorize.',
    )
    .addTag(
      SWAGGER_TAGS.search,
      'Listado de productos paginado, con búsqueda por descripción y filtros por categoría, subcategoría y UPC.',
    )
    .addTag(
      SWAGGER_TAGS.products,
      'Detalle, alta, edición y eliminación de productos.',
    )
    .addTag(
      SWAGGER_TAGS.categories,
      'Categorías y subcategorías de solo lectura, con sus conteos.',
    )
    .addTag(SWAGGER_TAGS.status, 'Comprobación de que la API está viva.')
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
    // Sin etiquetas automáticas por controller: cada ruta declara su sección.
    () =>
      SwaggerModule.createDocument(app, config, { autoTagControllers: false }),
    { swaggerOptions: { persistAuthorization: true } },
  );
}
