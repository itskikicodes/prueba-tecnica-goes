import { User, UserRole } from '../../users/entities/user.entity';
import { buildJwtOptions } from '../jwt-config';

/** Utilidades compartidas por las pruebas de autenticación. */

export const TEST_JWT_SECRET = 'secreto-de-pruebas-con-mas-de-32-caracteres';

export const testJwtOptions = buildJwtOptions(TEST_JWT_SECRET, '1h');

export function makeUser(overrides: Partial<User> = {}): User {
  return Object.assign(new User(), {
    id: 1,
    username: 'admin@prueba.local',
    password: 'Admin123!',
    role: UserRole.ADMIN,
    ...overrides,
  });
}

/** Lee el encabezado o el payload de un JWT sin verificarlo. */
export function decodeJwtPart(token: string, part: 0 | 1): unknown {
  const parsed: unknown = JSON.parse(
    Buffer.from(token.split('.')[part], 'base64url').toString('utf8'),
  );
  return parsed;
}

/** Codifica un JWT sin firma (`alg: none`), para comprobar que se rechaza. */
export function unsignedJwt(payload: object): string {
  const encode = (part: object) =>
    Buffer.from(JSON.stringify(part)).toString('base64url');
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(payload)}.`;
}
