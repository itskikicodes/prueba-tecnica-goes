import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export const INVALID_ID = 'El id debe ser un número entero positivo';

/**
 * `:id` de la ruta: solo dígitos (400 si no). No acota el valor: un id que no
 * existe, aunque no quepa en la columna, lo resuelve el servicio con un 404.
 */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^\d+$/.test(value)) {
      throw new BadRequestException(INVALID_ID);
    }
    return Number(value);
  }
}
