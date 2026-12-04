import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { decodeJwt } from "@/lib/jwt";
import type { JwtPayload } from "@/schemas/auth.schema";

interface SessionState {
  token: string | null;
  /** Payload del token, leído sin verificar la firma. */
  user: JwtPayload | null;
  /** Guarda el token. Devuelve `false` si no se puede leer. */
  signIn: (token: string) => boolean;
  signOut: () => void;
}

/**
 * Sesión en `localStorage` (lo pide el enunciado). Solo se persiste el token;
 * el usuario se vuelve a leer de él al cargar.
 */
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      signIn: (token) => {
        const user = decodeJwt(token);
        set(user ? { token, user } : { token: null, user: null });
        return user !== null;
      },
      signOut: () => set({ token: null, user: null }),
    }),
    {
      name: "upc-session",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ token }) => ({ token }),
      merge: (persisted, current) => {
        // Lo guardado puede venir alterado: si el token no se lee, sin sesión.
        const token = (persisted as { token?: unknown } | undefined)?.token;
        if (typeof token !== "string") return current;
        const user = decodeJwt(token);
        return user ? { ...current, token, user } : current;
      },
    },
  ),
);
