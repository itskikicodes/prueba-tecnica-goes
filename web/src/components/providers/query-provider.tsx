"use client";

import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { notifyError } from "@/lib/notify-error";
import { ApiError, ApiResponseFormatError } from "@/services/api-client";

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: {
      /** `true` si la pantalla comunica el error y no corresponde el toast. */
      silentError?: boolean;
    };
  }
}

/**
 * Un 4xx o una respuesta con formato inválido no se arreglan reintentando; un
 * error de red o un 5xx, quizás.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiResponseFormatError) return false;
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < 1;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error, query) => {
            if (!query.meta?.silentError) notifyError(error);
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: shouldRetry,
          },
        },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
