import { ValueTransformer } from 'typeorm';

export const UPC_LENGTH = 12;

/**
 * El UPC se guarda como bigint, pero en la aplicación es siempre un string de
 * 12 dígitos: el cero inicial forma parte del código (p. ej. "010433218194").
 *
 * El driver `pg` devuelve los bigint como string; aquí se normalizan y se
 * rellenan con ceros a la izquierda. El máximo (999999999999) cabe de sobra
 * en un número de JavaScript sin perder precisión.
 */
export const upcCodeTransformer: ValueTransformer = {
  to: (value: string | null | undefined): number | null | undefined =>
    value === null || value === undefined ? value : Number(value),
  from: (value: string | number | null): string | null =>
    value === null ? null : String(value).padStart(UPC_LENGTH, '0'),
};
