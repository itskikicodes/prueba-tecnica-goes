import { LockIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function ReadOnlyBadge() {
  return (
    <Badge variant="outline" className="bg-background">
      <LockIcon aria-hidden="true" />
      Solo lectura
    </Badge>
  );
}
