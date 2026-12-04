"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon, ClockIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { msUntilExpiry } from "@/lib/jwt";
import { loginSchema, type LoginInput } from "@/schemas/auth.schema";
import { ApiError } from "@/services/api-client";
import { authService } from "@/services/auth.service";
import { useSessionStore } from "@/stores/session.store";

const HOME = "/products";

function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Usuario o contraseña incorrectos.";
    if (error.errorId) return `${error.message} Código: ${error.errorId}`;
    return error.message;
  }
  return "Ocurrió un error inesperado. Intenta de nuevo.";
}

export function LoginForm() {
  const router = useRouter();
  const expired = useSearchParams().get("expired") === "1";
  const signIn = useSessionStore((s) => s.signIn);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  // Con una sesión vigente no tiene sentido mostrar el login.
  useEffect(() => {
    const { user } = useSessionStore.getState();
    if (user && msUntilExpiry(user) > 0) router.replace(HOME);
  }, [router]);

  async function onSubmit(values: LoginInput) {
    setError(null);
    try {
      const { accessToken } = await authService.login(values);
      if (!signIn(accessToken)) throw new Error("Token ilegible");
      router.replace(HOME);
    } catch (e) {
      setError(loginErrorMessage(e));
      if (e instanceof ApiError && e.status === 401) {
        form.setError("password", { type: "server" });
      }
    }
  }

  const { isSubmitting } = form.formState;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex w-full max-w-[340px] flex-col gap-6"
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Inicia sesión</h1>
        <p className="text-sm text-muted-foreground">
          Ingresa tu usuario y contraseña para acceder al catálogo.
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>No pudimos iniciar sesión</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : expired ? (
        <Alert role="status">
          <ClockIcon />
          <AlertTitle>Tu sesión venció</AlertTitle>
          <AlertDescription>Inicia sesión de nuevo para continuar.</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup className="gap-6">
        <Controller
          control={form.control}
          name="username"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="username">Usuario</FieldLabel>
              <Input
                {...field}
                id="username"
                type="text"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="nombre@empresa.com"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Contraseña</FieldLabel>
              <Input
                {...field}
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Ingresando…" : "Ingresar"}
        </Button>
      </FieldGroup>

      <p className="text-center text-[13px] text-muted-foreground">
        ¿Problemas para ingresar? Contacta a soporte.
      </p>
    </form>
  );
}
