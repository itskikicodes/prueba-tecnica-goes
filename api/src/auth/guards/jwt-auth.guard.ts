import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { VerifiedJwtPayload, isVerifiedJwtPayload } from '../jwt-payload';

export const MISSING_TOKEN = 'Falta el token de acceso';
export const INVALID_TOKEN = 'Token inválido o vencido';

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i;

type RequestWithUser = Request & { user?: VerifiedJwtPayload };

/**
 * Guard global: toda ruta pide `Authorization: Bearer <token>` salvo las
 * marcadas con @Public(). El token se verifica solo con HS256 (opciones de
 * JwtModule) y después se comprueba la forma del payload.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = BEARER_PATTERN.exec(request.headers.authorization ?? '')?.[1];
    if (!token) {
      throw new UnauthorizedException(MISSING_TOKEN);
    }

    let payload: unknown;
    try {
      payload = await this.jwtService.verifyAsync<object>(token);
    } catch {
      throw new UnauthorizedException(INVALID_TOKEN);
    }
    if (!isVerifiedJwtPayload(payload)) {
      throw new UnauthorizedException(INVALID_TOKEN);
    }

    request.user = payload;
    return true;
  }
}
