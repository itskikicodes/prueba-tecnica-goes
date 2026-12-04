import { LockIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** Aviso para el manager: solo puede consultar. */
export function ReadOnlyNotice() {
  return (
    <Alert role="note">
      <LockIcon />
      <AlertTitle>Modo consulta</AlertTitle>
      <AlertDescription>
        Tu rol (manager) permite ver productos y su detalle, sin crear, editar
        ni eliminar.
      </AlertDescription>
    </Alert>
  );
}
