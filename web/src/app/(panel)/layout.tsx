import { Suspense } from "react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { PanelSkeleton } from "@/components/layout/panel-skeleton";
import { QueryProvider } from "@/components/providers/query-provider";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SessionGuard } from "@/features/auth/components/session-guard";

export default function PanelLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <SessionGuard>
        <QueryProvider>
          <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="min-w-0">{children}</SidebarInset>
          </SidebarProvider>
        </QueryProvider>
      </SessionGuard>
    </Suspense>
  );
}
