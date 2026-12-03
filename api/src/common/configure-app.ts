import { INestApplication } from '@nestjs/common';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { jsonBodyParser } from './json-body-parser';
import { buildValidationPipe } from './validation-pipe';

/**
 * Configuración HTTP común a main.ts y a las pruebas HTTP, para que las
 * pruebas respondan exactamente igual que la aplicación. La aplicación debe
 * crearse con `{ bodyParser: false }`: el parser se registra aquí.
 */
export function configureApp(app: INestApplication): void {
  app.use(jsonBodyParser());
  app.useGlobalPipes(buildValidationPipe());
  app.useGlobalFilters(new AllExceptionsFilter());
}
