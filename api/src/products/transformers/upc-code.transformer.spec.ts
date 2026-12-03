import { upcCodeTransformer } from './upc-code.transformer';

describe('upcCodeTransformer', () => {
  describe('to (hacia la base)', () => {
    it('convierte el string a número', () => {
      expect(upcCodeTransformer.to('795106933306')).toBe(795106933306);
    });

    it('acepta UPC con cero inicial', () => {
      expect(upcCodeTransformer.to('010433218194')).toBe(10433218194);
    });

    it('deja pasar null y undefined', () => {
      expect(upcCodeTransformer.to(null)).toBeNull();
      expect(upcCodeTransformer.to(undefined)).toBeUndefined();
    });
  });

  describe('from (desde la base)', () => {
    it('rellena con ceros el bigint que pg devuelve como string', () => {
      expect(upcCodeTransformer.from('10433218194')).toBe('010433218194');
    });

    it('acepta también números', () => {
      expect(upcCodeTransformer.from(795106933306)).toBe('795106933306');
    });

    it('deja pasar null', () => {
      expect(upcCodeTransformer.from(null)).toBeNull();
    });
  });
});
