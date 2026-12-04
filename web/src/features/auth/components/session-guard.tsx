"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useRef, type ReactNode } from "react";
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
 * Esto es experiencia de usuario: quien protege los datos es la API.
 */
export function SessionGuard({ children }: { children: ReactNode }) {
  use(browser("La sesión se guarda en localStorage."));

  const router = useRouter();
  const user = useSessionStore((s) => s.user);
  const signOut = useSessionStore((s) => s.signOut);
  const remaining = user ? msUntilExpiry(user) : 0;
  const valid = remaining > 0;
  // Al vencer, signOut() vuelve a renderizar sin usuario: sin esto, la rama
  // `!user` pisaría la redirección con el aviso de sesión vencida.
  const redirecting = useRef(false);

  useEffect(() => {
    if (redirecting.current) return;
    if (!user) {
      router.replace(LOGIN);
      return;
    }
    const expire = () => {
      redirecting.current = true;
      signOut();
      router.replace(LOGIN_EXPIRED);
    };
    if (remaining <= 0) {
      expire();
      return;
    }
    const timer = setTimeout(expire, remaining);
    return () => clearTimeout(timer);
  }, [user, remaining, router, signOut]);

  return valid ? children : null;
}
