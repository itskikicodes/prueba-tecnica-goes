"use client";

import type { ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  /**
   * El diálogo no se cierra solo al confirmar: lo cierra quien lo usa, cuando
   * termina la acción (o enseguida, si no espera nada).
   */
  onConfirm: () => void;
  /** Acción en curso: botones deshabilitados y `pendingLabel` en el botón. */
  pending?: boolean;
  pendingLabel?: string;
  /** Acción destructiva: el botón de confirmar va en rojo. */
  destructive?: boolean;
}

/** Diálogo para confirmar una acción irreversible. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  pending = false,
  pendingLabel,
  destructive,
}: ConfirmDialogProps) {
  return (
    <AlertDialog
      open={open}
      // Mientras la acción está en curso no se cierra con Escape.
      onOpenChange={(next) => !pending && onOpenChange(next)}
    >
      <AlertDialogContent className="gap-4 p-6 data-[size=default]:sm:max-w-lg">
        <AlertDialogHeader className="gap-2">
          <AlertDialogTitle className="text-lg font-semibold">{title}</AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mx-0 mb-0 border-0 bg-transparent p-0">
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            disabled={pending}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            {pending && pendingLabel ? pendingLabel : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
