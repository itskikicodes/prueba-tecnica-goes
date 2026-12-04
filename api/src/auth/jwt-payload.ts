import { Request } from 'express';
import { UserRole } from '../users/entities/user.entity';

/** Datos que viajan en el token. */
export interface JwtPayload {
  /** Id del usuario. */
  sub: number;
  username: string;
  role: UserRole;
}

/** Payload ya verificado: incluye las fechas que agrega jsonwebtoken. */
export interface VerifiedJwtPayload extends JwtPayload {
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  user: VerifiedJwtPayload;
}

const USER_ROLES: readonly string[] = Object.values(UserRole);

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && USER_ROLES.includes(value);
}

/**
 * Comprueba la forma del payload después de verificar la firma: la firma
 * prueba quién emitió el token, no que traiga los campos que se esperan.
 * Exige `exp` para no aceptar tokens sin vencimiento.
 */
export function isVerifiedJwtPayload(
  value: unknown,
): value is VerifiedJwtPayload {
  return (
    typeof value === 'object' &&
    value !== null &&
    'sub' in value &&
    Number.isInteger(value.sub) &&
    'username' in value &&
    typeof value.username === 'string' &&
    value.username !== '' &&
    'role' in value &&
    isUserRole(value.role) &&
    'iat' in value &&
    typeof value.iat === 'number' &&
    'exp' in value &&
    typeof value.exp === 'number'
  );
}
