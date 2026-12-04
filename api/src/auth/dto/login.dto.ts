import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

// class-validator ejecuta los decoradores de abajo hacia arriba y, con
// stopAtFirstError, informa solo el primero que falla: obligatorio → texto →
// largo.
export class LoginDto {
  /** @example "admin@prueba.local" */
  @MaxLength(100, { message: 'username admite como máximo 100 caracteres' })
  @IsString({ message: 'username debe ser texto' })
  @IsNotEmpty({ message: 'username es obligatorio' })
  username: string;

  /** @example "Admin123!" */
  @MaxLength(255, { message: 'password admite como máximo 255 caracteres' })
  @IsString({ message: 'password debe ser texto' })
  @IsNotEmpty({ message: 'password es obligatorio' })
  password: string;
}
