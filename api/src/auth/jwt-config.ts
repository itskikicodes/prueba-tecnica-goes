import { JwtModuleOptions, JwtSignOptions } from '@nestjs/jwt';

/** Formato que acepta jsonwebtoken para `expiresIn` (p. ej. `1h`, `30m`). */
export type ExpiresIn = Exclude<
  JwtSignOptions['expiresIn'],
  number | undefined
>;

const EXPIRES_IN_PATTERN = /^[1-9]\d*(ms|s|m|h|d)$/;
const MIN_SECRET_LENGTH = 32;

/** Único algoritmo que se firma y se acepta. */
export const JWT_ALGORITHM = 'HS256';

export function isExpiresIn(value: string): value is ExpiresIn {
  return EXPIRES_IN_PATTERN.test(value);
}

/**
 * Opciones de JwtModule a partir de las variables de entorno. Falla al
 * arrancar si el secreto es corto o la expiración no tiene un formato válido.
 */
export function buildJwtOptions(
  secret: string,
  expiresIn: string,
): JwtModuleOptions {
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET debe tener al menos ${MIN_SECRET_LENGTH} caracteres`,
    );
  }
  if (!isExpiresIn(expiresIn)) {
    throw new Error(
      `JWT_EXPIRES_IN "${expiresIn}" no es válido; usa un número y una unidad (ms, s, m, h, d), p. ej. 1h`,
    );
  }
  return {
    secret,
    signOptions: { algorithm: JWT_ALGORITHM, expiresIn },
    verifyOptions: { algorithms: [JWT_ALGORITHM] },
  };
}
