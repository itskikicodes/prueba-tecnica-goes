"use client";

import { MenuIcon, PanelLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

/** Escritorio: contrae la sidebar. Mobile: abre el menú (hamburguesa). */
export function SidebarToggle() {
  const { isMobile, toggleSidebar } = useSidebar();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSidebar}
      aria-label={isMobile ? "Abrir menú" : "Contraer menú"}
      className="size-11 md:size-8"
    >
      {isMobile ? <MenuIcon className="size-5" /> : <PanelLeftIcon />}
    </Button>
  );
}
