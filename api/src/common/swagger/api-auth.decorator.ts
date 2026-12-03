import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';

/** Documenta rutas protegidas: esquema Bearer y respuesta 401. */
export function ApiAuth() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiUnauthorizedResponse({
      description: 'Sin token, o token inválido o vencido.',
      type: ErrorResponseDto,
    }),
  );
}

/** Documenta la respuesta 403 de una ruta con @Roles(UserRole.ADMIN). */
export function ApiAdminOnly() {
  return ApiForbiddenResponse({
    description: 'Solo un admin puede usar esta ruta.',
    type: ErrorResponseDto,
  });
}
