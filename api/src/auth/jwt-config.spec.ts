import { buildJwtOptions, isExpiresIn } from './jwt-config';

const SECRET = 'x'.repeat(32);

describe('jwt-config', () => {
  it.each(['1h', '30m', '3600s', '7d', '500ms'])('acepta %s', (value) => {
    expect(isExpiresIn(value)).toBe(true);
  });

  it.each(['', '0h', 'h', '1 hora', '1.5h', '-1h', '1y', '3600'])(
    'rechaza "%s"',
    (value) => {
      expect(isExpiresIn(value)).toBe(false);
    },
  );

  it('firma y verifica solo con HS256', () => {
    expect(buildJwtOptions(SECRET, '1h')).toEqual({
      secret: SECRET,
      signOptions: { algorithm: 'HS256', expiresIn: '1h' },
      verifyOptions: { algorithms: ['HS256'] },
    });
  });

  it('falla con un secreto corto', () => {
    expect(() => buildJwtOptions('corto', '1h')).toThrow(
      'JWT_SECRET debe tener al menos 32 caracteres',
    );
  });

  it('falla con una expiración inválida', () => {
    expect(() => buildJwtOptions(SECRET, 'nunca')).toThrow(
      'JWT_EXPIRES_IN "nunca" no es válido',
    );
  });
});
