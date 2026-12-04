"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, type ReactNode } from "react";
import { browser } from "react-dom";

import { msUntilExpiry } from "@/lib/jwt";
import { useSessionStore } from "@/stores/session.store";

const LOGIN = "/login";
const LOGIN_EXPIRED = "/login?expired=1";

/**
 * No deja ver el panel sin una sesión vigente. La sesión vive en
 * `localStorage`, así que el guard se renderiza solo en el navegador; mientras
 * tanto se ve el fallback del Suspense que lo envuelve.
 *
 * La sesión termina al vencer el token o cuando la API responde 401
 * (api-client); en ambos casos se va al login con el aviso de sesión vencida.
 * Esto es experiencia de usuario: quien protege los datos es la API.
 */
export function SessionGuard({ children }: { children: ReactNode }) {
  use(browser("La sesión se guarda en localStorage."));

  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const endReason = useSessionStore((s) => s.endReason);
  const signOut = useSessionStore((s) => s.signOut);

  useEffect(() => {
    if (!user) {
      router.replace(endReason === "expired" ? LOGIN_EXPIRED : LOGIN);
      return;
    }
    const timer = setTimeout(
      () => signOut("expired"),
      Math.max(0, msUntilExpiry(user)),
    );
    return () => clearTimeout(timer);
  }, [user, endReason, router, signOut]);

  return user && msUntilExpiry(user) > 0 ? children : null;
}
