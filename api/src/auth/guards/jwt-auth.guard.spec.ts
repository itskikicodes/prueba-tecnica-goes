import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { UserRole } from '../../users/entities/user.entity';
import { Public } from '../decorators/public.decorator';
import { VerifiedJwtPayload } from '../jwt-payload';
import {
  TEST_JWT_SECRET,
  testJwtOptions,
  unsignedJwt,
} from '../testing/auth-test-utils';
import { INVALID_TOKEN, JwtAuthGuard, MISSING_TOKEN } from './jwt-auth.guard';

class TestController {
  @Public()
  publicRoute(this: void) {}

  protectedRoute(this: void) {}
}

type TestRequest = Partial<Request> & {
  headers: Record<string, string>;
  user?: VerifiedJwtPayload;
};

const now = Math.floor(Date.now() / 1000);
const validPayload = {
  sub: 1,
  username: 'admin@prueba.local',
  role: UserRole.ADMIN,
  iat: now,
  exp: now + 3600,
};

describe('JwtAuthGuard', () => {
  const jwtService = new JwtService(testJwtOptions);
  /** Firma payloads arbitrarios (con o sin exp) con el secreto correcto. */
  const rawSigner = new JwtService({ secret: TEST_JWT_SECRET });
  const guard = new JwtAuthGuard(jwtService, new Reflector());

  function run(
    route: 'publicRoute' | 'protectedRoute',
    authorization?: string,
  ): { result: Promise<boolean>; request: TestRequest } {
    const request: TestRequest = {
      headers: authorization === undefined ? {} : { authorization },
    };
    const context = new ExecutionContextHost(
      [request, {}, () => undefined],
      TestController,
      TestController.prototype[route],
    );
    return { result: guard.canActivate(context), request };
  }

  async function expectUnauthorized(
    authorization: string | undefined,
    message: string,
  ) {
    const error: unknown = await run(
      'protectedRoute',
      authorization,
    ).result.then(
      () => undefined,
      (rejection: unknown) => rejection,
    );
    expect(error).toBeInstanceOf(UnauthorizedException);
    expect(error).toHaveProperty('message', message);
  }

  it('deja pasar una ruta @Public() sin token', async () => {
    await expect(run('publicRoute').result).resolves.toBe(true);
  });

  it('acepta un token válido y deja el payload en request.user', async () => {
    const token = rawSigner.sign(validPayload);
    const { result, request } = run('protectedRoute', `Bearer ${token}`);
    await expect(result).resolves.toBe(true);
    expect(request.user).toEqual(validPayload);
  });

  it('acepta el esquema Bearer sin distinguir mayúsculas', async () => {
    const token = rawSigner.sign(validPayload);
    await expect(run('protectedRoute', `bearer ${token}`).result).resolves.toBe(
      true,
    );
  });

  describe('responde 401', () => {
    it('sin header Authorization', async () => {
      await expectUnauthorized(undefined, MISSING_TOKEN);
    });

    it('con un esquema distinto de Bearer', async () => {
      await expectUnauthorized(
        `Basic ${Buffer.from('admin:Admin123!').toString('base64')}`,
        MISSING_TOKEN,
      );
    });

    it('con Bearer sin token', async () => {
      await expectUnauthorized('Bearer ', MISSING_TOKEN);
    });

    it('con un token mal formado', async () => {
      await expectUnauthorized('Bearer abc.def.ghi', INVALID_TOKEN);
    });

    it('con un token firmado con otro secreto', async () => {
      const token = new JwtService({
        secret: 'otro-secreto-con-mas-de-32-caracteres!!',
      }).sign(validPayload);
      await expectUnauthorized(`Bearer ${token}`, INVALID_TOKEN);
    });

    it('con un token vencido', async () => {
      const token = rawSigner.sign({
        ...validPayload,
        iat: now - 7200,
        exp: now - 3600,
      });
      await expectUnauthorized(`Bearer ${token}`, INVALID_TOKEN);
    });

    it('con un token sin firma (alg: none)', async () => {
      await expectUnauthorized(
        `Bearer ${unsignedJwt(validPayload)}`,
        INVALID_TOKEN,
      );
    });

    it('con un token firmado con otro algoritmo (HS512)', async () => {
      const token = rawSigner.sign(validPayload, { algorithm: 'HS512' });
      await expectUnauthorized(`Bearer ${token}`, INVALID_TOKEN);
    });

    it('con un token sin vencimiento', async () => {
      const { sub, username, role, iat } = validPayload;
      const token = rawSigner.sign({ sub, username, role, iat });
      await expectUnauthorized(`Bearer ${token}`, INVALID_TOKEN);
    });

    it.each([
      ['un rol desconocido', { role: 'root' }],
      ['sub no numérico', { sub: '1' }],
      ['username vacío', { username: '' }],
    ])('con un payload con %s', async (_, override) => {
      const token = rawSigner.sign({ ...validPayload, ...override });
      await expectUnauthorized(`Bearer ${token}`, INVALID_TOKEN);
    });
  });
});
