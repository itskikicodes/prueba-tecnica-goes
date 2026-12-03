import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/entities/user.entity';

export const ROLES_KEY = 'roles';

/**
 * Roles que pueden usar la ruta. Sin este decorador, la ruta la puede usar
 * cualquier usuario con sesión. Los permisos se declaran por ruta, no por
 * método HTTP.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
