import { nowWithoutMilliseconds, toIsoSeconds } from './dates';

describe('dates', () => {
  it('formatea sin milisegundos', () => {
    expect(toIsoSeconds(new Date('2026-01-15T14:30:00.987Z'))).toBe(
      '2026-01-15T14:30:00Z',
    );
  });

  it('trunca la hora actual al segundo', () => {
    jest.useFakeTimers({ now: new Date('2026-12-03T10:20:30.456Z') });
    try {
      expect(nowWithoutMilliseconds()).toEqual(
        new Date('2026-12-03T10:20:30.000Z'),
      );
    } finally {
      jest.useRealTimers();
    }
  });
});
