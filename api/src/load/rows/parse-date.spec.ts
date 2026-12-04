import { parseDate } from './parse-date';

describe('parseDate', () => {
  it('interpreta ISO 8601 en UTC', () => {
    expect(parseDate('2026-03-10T15:20:00Z')).toEqual({
      date: new Date('2026-03-10T15:20:00.000Z'),
      format: 'iso',
    });
  });

  it('admite milisegundos', () => {
    expect(parseDate('2026-03-10T15:20:00.5Z')?.date.toISOString()).toBe(
      '2026-03-10T15:20:00.500Z',
    );
  });

  it('interpreta dd/mm/yyyy HH:mm en UTC', () => {
    expect(parseDate('15/03/2026 10:00')).toEqual({
      date: new Date('2026-03-15T10:00:00.000Z'),
      format: 'dmy',
    });
  });

  it('rechaza fechas que no existen en el calendario', () => {
    expect(parseDate('2026-02-30T10:00:00Z')).toBeNull();
    expect(parseDate('2026-02-29T10:00:00Z')).toBeNull();
    expect(parseDate('31/04/2026 10:00')).toBeNull();
    expect(parseDate('2026-03-10T24:00:00Z')).toBeNull();
  });

  it('acepta el 29 de febrero de un año bisiesto', () => {
    expect(parseDate('2028-02-29T10:00:00Z')).not.toBeNull();
  });

  it('rechaza otros formatos', () => {
    for (const value of [
      '',
      '2026-03-10',
      '2026-03-10T15:20:00',
      '2026-03-10T15:20:00-06:00',
      '03/15/2026',
      '15/03/2026 10:00:00',
    ]) {
      expect(parseDate(value)).toBeNull();
    }
  });
});
