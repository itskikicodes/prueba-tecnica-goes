import {
  BadRequestException,
  HttpException,
  HttpStatus,
  PayloadTooLargeException,
} from '@nestjs/common';
import { json, RequestHandler } from 'express';

export const INVALID_JSON = 'El cuerpo de la petición no es un JSON válido';
export const PAYLOAD_TOO_LARGE = 'El cuerpo de la petición es demasiado grande';
export const UNSUPPORTED_ENCODING =
  'La codificación del cuerpo de la petición no es compatible';

/** Errores de la librería http-errors, que usa el parser de Express. */
function errorType(error: unknown): string | undefined {
  return typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    typeof error.type === 'string'
    ? error.type
    : undefined;
}

/**
 * Traduce los errores del parser según su `type`. Si se dejaran pasar, Nest
 * los convierte en un 400 con el mensaje técnico de JSON.parse y se pierde el
 * tipo; por eso se traducen aquí, en el origen.
 */
export function toBodyParserException(error: unknown): unknown {
  switch (errorType(error)) {
    case 'entity.parse.failed':
      return new BadRequestException(INVALID_JSON);
    case 'entity.too.large':
      return new PayloadTooLargeException(PAYLOAD_TOO_LARGE);
    case 'encoding.unsupported':
    case 'charset.unsupported':
      return new HttpException(
        UNSUPPORTED_ENCODING,
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      );
    default:
      return error;
  }
}

/** express.json() con los errores traducidos (límite: 100 kB). */
export function jsonBodyParser(): RequestHandler {
  const parse = json({ limit: '100kb' });
  return (request, response, next) => {
    parse(request, response, (error?: unknown) => {
      if (error === undefined) {
        next();
      } else {
        next(toBodyParserException(error));
      }
    });
  };
}
