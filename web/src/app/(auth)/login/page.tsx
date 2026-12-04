import type { Metadata } from "next";
import { Suspense } from "react";

import { BrandMark } from "@/components/shared/brand-mark";
import { LoginCover } from "@/features/auth/components/login-cover";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <div className="flex min-h-svh">
      <div className="flex flex-1 basis-1/2 flex-col gap-4 px-6 py-6 sm:px-10">
        <div className="flex items-center gap-2 text-sm font-medium">
          <BrandMark className="size-6 rounded-md bg-primary" />
          Catálogo UPC
        </div>
        <div className="flex flex-1 items-center justify-center">
          {/* LoginForm lee ?expired de la URL: necesita un Suspense. */}
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
      <LoginCover />
    </div>
  );
}
