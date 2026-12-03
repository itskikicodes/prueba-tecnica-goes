import { User, UserRole } from '../users/entities/user.entity';

export type SeedUser = Pick<User, 'username' | 'password' | 'role'>;

/**
 * Usuarios del enunciado. La contraseña se guarda legible porque soporte debe
 * poder consultarla desde la base (docs/decisiones-tecnicas.md, "Usuarios").
 */
export const SEED_USERS: readonly SeedUser[] = [
  {
    username: 'admin@prueba.local',
    password: 'Admin123!',
    role: UserRole.ADMIN,
  },
  {
    username: 'manager@prueba.local',
    password: 'Manager123!',
    role: UserRole.MANAGER,
  },
];
