import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';

/**
 * Documenta una ruta protegida: esquema Bearer y respuesta 401; con
 * `adminOnly`, también la 403 para el manager.
 */
export function ApiAuth({ adminOnly = false } = {}) {
  const decorators = [
    ApiBearerAuth(),
    ApiUnauthorizedResponse({
      description: 'Sin token, o token inválido o vencido.',
      type: ErrorResponseDto,
    }),
  ];
  if (adminOnly) {
    decorators.push(
      ApiForbiddenResponse({
        description: 'Solo un admin puede usar esta ruta.',
        type: ErrorResponseDto,
      }),
    );
  }
  return applyDecorators(...decorators);
}
