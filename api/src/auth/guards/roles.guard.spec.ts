import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { UserRole } from '../../users/entities/user.entity';
import { Roles } from '../decorators/roles.decorator';
import { VerifiedJwtPayload } from '../jwt-payload';
import { FORBIDDEN_ROLE, RolesGuard } from './roles.guard';

class TestController {
  anyUser(this: void) {}

  @Roles(UserRole.ADMIN)
  adminOnly(this: void) {}

  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  bothRoles(this: void) {}
}

@Roles(UserRole.ADMIN)
class AdminController {
  inherited(this: void) {}
}

type Route = Exclude<keyof TestController, 'constructor'>;

function userWith(role: UserRole): VerifiedJwtPayload {
  return { sub: 1, username: `${role}@prueba.local`, role, iat: 0, exp: 1 };
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  function check(route: Route, user?: VerifiedJwtPayload): boolean {
    const context = new ExecutionContextHost(
      [{ user }, {}, () => undefined],
      TestController,
      TestController.prototype[route],
    );
    return guard.canActivate(context);
  }

  function expectForbidden(run: () => boolean) {
    expect(run).toThrow(ForbiddenException);
    expect(run).toThrow(FORBIDDEN_ROLE);
  }

  it('deja pasar una ruta sin @Roles a cualquier usuario', () => {
    expect(check('anyUser', userWith(UserRole.MANAGER))).toBe(true);
  });

  it('deja pasar al admin en una ruta solo para admin', () => {
    expect(check('adminOnly', userWith(UserRole.ADMIN))).toBe(true);
  });

  it('responde 403 al manager en una ruta solo para admin', () => {
    expectForbidden(() => check('adminOnly', userWith(UserRole.MANAGER)));
  });

  it('acepta cualquiera de los roles listados', () => {
    expect(check('bothRoles', userWith(UserRole.MANAGER))).toBe(true);
    expect(check('bothRoles', userWith(UserRole.ADMIN))).toBe(true);
  });

  it('responde 403 si la ruta pide rol y no hay usuario', () => {
    expectForbidden(() => check('adminOnly'));
  });

  it('aplica @Roles declarado en el controlador', () => {
    const run = (user: VerifiedJwtPayload) =>
      guard.canActivate(
        new ExecutionContextHost(
          [{ user }, {}, () => undefined],
          AdminController,
          AdminController.prototype.inherited,
        ),
      );
    expect(run(userWith(UserRole.ADMIN))).toBe(true);
    expectForbidden(() => run(userWith(UserRole.MANAGER)));
  });
});
