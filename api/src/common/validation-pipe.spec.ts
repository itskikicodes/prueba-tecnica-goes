import { BadRequestException } from '@nestjs/common';
import { IsNotEmpty, IsString } from 'class-validator';
import { buildValidationPipe } from './validation-pipe';

class SampleDto {
  @IsString({ message: 'name debe ser texto' })
  @IsNotEmpty({ message: 'name es obligatorio' })
  name: string;
}

async function messagesFor(value: unknown): Promise<unknown> {
  try {
    await buildValidationPipe().transform(value, {
      type: 'body',
      metatype: SampleDto,
    });
  } catch (error) {
    if (error instanceof BadRequestException) {
      const response = error.getResponse();
      return typeof response === 'object' && 'message' in response
        ? response.message
        : response;
    }
    throw error;
  }
  return 'sin error';
}

describe('buildValidationPipe', () => {
  it('acepta un body válido', async () => {
    await expect(messagesFor({ name: 'x' })).resolves.toBe('sin error');
  });

  it('usa los mensajes del DTO, uno por campo', async () => {
    await expect(messagesFor({})).resolves.toEqual(['name es obligatorio']);
    await expect(messagesFor({ name: 1 })).resolves.toEqual([
      'name debe ser texto',
    ]);
  });

  it('traduce los campos no permitidos', async () => {
    await expect(
      messagesFor({ name: 'x', addedBy: 'otro', role: 'admin' }),
    ).resolves.toEqual([
      'El campo addedBy no está permitido',
      'El campo role no está permitido',
    ]);
  });
});
