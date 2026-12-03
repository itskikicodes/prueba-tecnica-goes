import { ValidationPipe } from '@nestjs/common';

/**
 * Valida los body con los DTO y rechaza campos que el DTO no declara. Informa
 * un solo error por campo: el primero que falla.
 */
export function buildValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    stopAtFirstError: true,
  });
}
