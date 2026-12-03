import { ValidationPipe } from '@nestjs/common';

/** Valida los body con los DTO y rechaza campos que el DTO no declara. */
export function buildValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}
