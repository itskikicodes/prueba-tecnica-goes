import type { UserRole } from "@/schemas/auth.schema";

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  manager: "Manager",
};

/** `admin@prueba.local` → `AD` */
export function userInitials(username: string): string {
  return username.split("@")[0].slice(0, 2).toUpperCase();
}
