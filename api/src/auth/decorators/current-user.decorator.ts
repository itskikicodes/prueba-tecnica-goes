import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthenticatedRequest, VerifiedJwtPayload } from '../jwt-payload';

/** Usuario del token, que JwtAuthGuard dejó en la petición. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): VerifiedJwtPayload =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
