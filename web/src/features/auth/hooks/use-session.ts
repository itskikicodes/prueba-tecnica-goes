import { useSessionStore } from "@/stores/session.store";

/**
 * Usuario de la sesión y si es admin. Solo para componentes dentro del panel,
 * que se renderiza en el navegador (ver SessionGuard).
 */
export function useSession() {
  const user = useSessionStore((s) => s.user);
  const signOut = useSessionStore((s) => s.signOut);
  return { user, isAdmin: user?.role === "admin", signOut };
}
