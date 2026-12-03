import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, timingSafeEqual } from 'node:crypto';
import { UsersService } from '../users/users.service';
import { JwtPayload } from './jwt-payload';

export const INVALID_CREDENTIALS = 'Credenciales incorrectas';

/** Se compara contra este valor cuando el usuario no existe. */
const PLACEHOLDER_PASSWORD = 'contraseña-de-relleno-para-igualar-tiempos';

/**
 * Compara en tiempo constante. Se comparan los hash para que las dos entradas
 * tengan el mismo largo, como exige timingSafeEqual, sin revelar el largo de
 * la contraseña.
 */
function safeEqual(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest();
  const hashB = createHash('sha256').update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Devuelve un token si las credenciales son correctas. Usuario inexistente y
   * contraseña incorrecta responden igual, y en el mismo tiempo, para no
   * revelar qué usuarios existen.
   */
  async login(
    username: string,
    password: string,
  ): Promise<{ accessToken: string }> {
    const user = await this.usersService.findByUsername(username);
    const passwordMatches = safeEqual(
      password,
      user?.password ?? PLACEHOLDER_PASSWORD,
    );

    if (!user || !passwordMatches) {
      throw new UnauthorizedException(INVALID_CREDENTIALS);
    }

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };
    return { accessToken: await this.jwtService.signAsync(payload) };
  }
}
