import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { UserRole } from '../../users/entities/user.entity';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { VerifiedJwtPayload } from '../jwt-payload';

export const FORBIDDEN_ROLE = 'No tienes permiso para esta acción';

type RequestWithUser = Request & { user?: VerifiedJwtPayload };

/**
 * Guard global que corre después de JwtAuthGuard: si la ruta declara
 * @Roles(...), el rol del token debe estar en la lista (403 si no).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!roles || roles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest<RequestWithUser>();
    // Sin usuario (una ruta @Public() con @Roles) no se puede comprobar el rol.
    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException(FORBIDDEN_ROLE);
    }
    return true;
  }
}
