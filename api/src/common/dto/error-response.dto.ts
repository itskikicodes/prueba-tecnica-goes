import { ApiProperty } from '@nestjs/swagger';

/** Forma de los errores que devuelve Nest (400, 401, 403, 404). */
export class ErrorResponseDto {
  /** @example 401 */
  statusCode: number;

  // El plugin no representa uniones: se declara el esquema a mano.
  @ApiProperty({
    description: 'Un texto, o la lista de errores de validación en un 400.',
    oneOf: [
      { type: 'string', example: 'Credenciales incorrectas' },
      {
        type: 'array',
        items: { type: 'string' },
        example: ['username es obligatorio'],
      },
    ],
  })
  message: string | string[];

  /** @example "Unauthorized" */
  error: string;
}
