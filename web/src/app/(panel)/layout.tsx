import { Suspense } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { PanelSkeleton } from "@/components/layout/panel-skeleton";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SessionGuard } from "@/features/auth/components/session-guard";

export default function PanelLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <SessionGuard>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>{children}</SidebarInset>
        </SidebarProvider>
      </SessionGuard>
    </Suspense>
  );
}
