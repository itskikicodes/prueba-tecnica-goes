import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  /** @example "admin@prueba.local" */
  @IsString({ message: 'username debe ser texto' })
  @IsNotEmpty({ message: 'username es obligatorio' })
  @MaxLength(100, { message: 'username admite como máximo 100 caracteres' })
  username: string;

  /** @example "Admin123!" */
  @IsString({ message: 'password debe ser texto' })
  @IsNotEmpty({ message: 'password es obligatorio' })
  @MaxLength(255, { message: 'password admite como máximo 255 caracteres' })
  password: string;
}
