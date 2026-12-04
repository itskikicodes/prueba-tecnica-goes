import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';

/**
 * Convierte los errores de class-validator en mensajes en español. Los de cada
 * regla vienen de los DTO; aquí se traducen los que genera la propia librería.
 */
export function validationMessages(
  errors: ValidationError[],
  parentPath = '',
): string[] {
  return errors.flatMap((error) => {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const own = Object.entries(error.constraints ?? {}).map(
      ([rule, message]) => {
        if (rule === 'whitelistValidation') {
          return `El campo ${path} no está permitido`;
        }
        if (rule === 'unknownValue') {
          return 'El cuerpo de la petición debe ser un objeto JSON';
        }
        return message;
      },
    );
    return [...own, ...validationMessages(error.children ?? [], path)];
  });
}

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
    exceptionFactory: (errors) =>
      new BadRequestException(validationMessages(errors)),
  });
}
