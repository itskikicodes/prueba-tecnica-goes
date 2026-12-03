import { UserRole } from '../../users/entities/user.entity';

export class SessionUserDto {
  /** @example 1 */
  id: number;

  /** @example "admin@prueba.local" */
  username: string;

  role: UserRole;
}
