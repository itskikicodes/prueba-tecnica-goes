import { UnauthorizedException } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { User, UserRole } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService, INVALID_CREDENTIALS } from './auth.service';
import { isVerifiedJwtPayload } from './jwt-payload';
import {
  decodeJwtPart,
  makeUser,
  testJwtOptions,
} from './testing/auth-test-utils';

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: JwtService;
  const findByUsername = jest.fn<Promise<User | null>, [string]>();

  beforeEach(async () => {
    findByUsername.mockReset();
    const moduleRef = await Test.createTestingModule({
      imports: [JwtModule.register(testJwtOptions)],
      providers: [
        AuthService,
        { provide: UsersService, useValue: { findByUsername } },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
    jwtService = moduleRef.get(JwtService);
  });

  describe('credenciales correctas', () => {
    beforeEach(() => {
      findByUsername.mockResolvedValue(
        makeUser({
          id: 7,
          username: 'manager@prueba.local',
          password: 'Manager123!',
          role: UserRole.MANAGER,
        }),
      );
    });

    it('devuelve un token verificable con id, username y rol', async () => {
      const { accessToken } = await authService.login(
        'manager@prueba.local',
        'Manager123!',
      );

      const payload: unknown = await jwtService.verifyAsync(accessToken);
      expect(isVerifiedJwtPayload(payload)).toBe(true);
      expect(payload).toMatchObject({
        sub: 7,
        username: 'manager@prueba.local',
        role: 'manager',
      });
      expect(findByUsername).toHaveBeenCalledWith('manager@prueba.local');
    });

    it('firma con HS256', async () => {
      const { accessToken } = await authService.login(
        'manager@prueba.local',
        'Manager123!',
      );
      expect(decodeJwtPart(accessToken, 0)).toEqual({
        alg: 'HS256',
        typ: 'JWT',
      });
    });

    it('vence en una hora', async () => {
      const { accessToken } = await authService.login(
        'manager@prueba.local',
        'Manager123!',
      );
      const payload = decodeJwtPart(accessToken, 1);
      if (!isVerifiedJwtPayload(payload)) {
        throw new Error('Payload inesperado');
      }
      expect(payload.exp - payload.iat).toBe(3600);
    });

    it('no incluye la contraseña en el token', async () => {
      const { accessToken } = await authService.login(
        'manager@prueba.local',
        'Manager123!',
      );
      expect(Object.keys(decodeJwtPart(accessToken, 1) ?? {})).toEqual([
        'sub',
        'username',
        'role',
        'iat',
        'exp',
      ]);
    });
  });

  describe('credenciales incorrectas', () => {
    async function loginError(
      username: string,
      password: string,
    ): Promise<unknown> {
      return authService.login(username, password).then(
        () => {
          throw new Error('Se esperaba un error');
        },
        (error: unknown) => error,
      );
    }

    it('rechaza una contraseña incorrecta con 401', async () => {
      findByUsername.mockResolvedValue(makeUser());
      const error = await loginError('admin@prueba.local', 'otra');
      expect(error).toBeInstanceOf(UnauthorizedException);
      expect(error).toHaveProperty('message', INVALID_CREDENTIALS);
    });

    it('distingue mayúsculas en la contraseña', async () => {
      findByUsername.mockResolvedValue(makeUser());
      await expect(
        authService.login('admin@prueba.local', 'admin123!'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('responde igual si el usuario no existe', async () => {
      findByUsername.mockResolvedValue(makeUser());
      const wrongPassword = await loginError('admin@prueba.local', 'otra');

      findByUsername.mockResolvedValue(null);
      const unknownUser = await loginError('nadie@prueba.local', 'otra');

      expect(unknownUser).toBeInstanceOf(UnauthorizedException);
      expect(
        unknownUser instanceof UnauthorizedException &&
          unknownUser.getResponse(),
      ).toEqual(
        wrongPassword instanceof UnauthorizedException &&
          wrongPassword.getResponse(),
      );
    });

    it('no acepta la contraseña de relleno si el usuario no existe', async () => {
      findByUsername.mockResolvedValue(null);
      await expect(
        authService.login(
          'nadie@prueba.local',
          'contraseña-de-relleno-para-igualar-tiempos',
        ),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
