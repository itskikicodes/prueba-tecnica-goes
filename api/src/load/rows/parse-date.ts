export type DateFormat = 'iso' | 'dmy';

const ISO_UTC =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$/;
const DMY = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/;

/**
 * Interpreta una fecha ISO 8601 en UTC (`2026-03-10T15:20:00Z`) o
 * `dd/mm/yyyy HH:mm` en UTC. Devuelve null si el formato no es ninguno de los
 * dos o si la fecha no existe en el calendario: `Date` convierte en silencio
 * el 30 de febrero en el 2 de marzo, así que se comprueba que cada componente
 * se conserve.
 */
export function parseDate(
  value: string,
): { date: Date; format: DateFormat } | null {
  let parts: number[];
  let format: DateFormat;

  const iso = ISO_UTC.exec(value);
  const dmy = iso ? null : DMY.exec(value);
  if (iso) {
    const [, y, mo, d, h, mi, s, ms = '0'] = iso;
    parts = [y, mo, d, h, mi, s, ms.padEnd(3, '0')].map(Number);
    format = 'iso';
  } else if (dmy) {
    const [, d, mo, y, h, mi] = dmy;
    parts = [y, mo, d, h, mi, '0', '0'].map(Number);
    format = 'dmy';
  } else {
    return null;
  }

  const [year, month, day, hour, minute, second, millisecond] = parts;
  const date = new Date(
    Date.UTC(year, month - 1, day, hour, minute, second, millisecond),
  );
  const exists =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second;

  return exists ? { date, format } : null;
}
