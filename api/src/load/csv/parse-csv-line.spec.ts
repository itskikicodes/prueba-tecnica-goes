import { parseCsvLine } from './parse-csv-line';

describe('parseCsvLine', () => {
  it('separa campos simples', () => {
    expect(parseCsvLine('1,Leche,BEB')).toEqual(['1', 'Leche', 'BEB']);
  });

  it('conserva los espacios para que la validación los corrija', () => {
    expect(parseCsvLine('107, 863794026546 ,PAN')).toEqual([
      '107',
      ' 863794026546 ',
      'PAN',
    ]);
  });

  it('admite comas dentro de un campo entre comillas', () => {
    expect(
      parseCsvLine('109,"Galletas de Avena, Pasas y Miel 300g",1'),
    ).toEqual(['109', 'Galletas de Avena, Pasas y Miel 300g', '1']);
  });

  it('interpreta comillas escapadas', () => {
    expect(parseCsvLine('110,"Agua ""Premium"" Alcalina",1')).toEqual([
      '110',
      'Agua "Premium" Alcalina',
      '1',
    ]);
  });

  it('devuelve campos vacíos', () => {
    expect(parseCsvLine('111,,276483503059')).toEqual([
      '111',
      '',
      '276483503059',
    ]);
    expect(parseCsvLine('a,')).toEqual(['a', '']);
  });

  it('lanza error con comillas sin cerrar', () => {
    expect(() => parseCsvLine('1,"abierta,2')).toThrow('Comillas sin cerrar');
  });
});
