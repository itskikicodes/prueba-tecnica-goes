"use client";

import { LayersIcon, LogOutIcon, PackageIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { BrandMark } from "@/components/shared/brand-mark";
import { SheetClose } from "@/components/ui/sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSession } from "@/features/auth/hooks/use-session";
import { ROLE_LABELS, userInitials } from "@/features/auth/role-labels";
import { useCategories } from "@/features/categories/hooks/use-categories";
import { ApiHealthIndicator } from "@/features/health/components/api-health-indicator";
import { formatCount } from "@/lib/format";

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const { isMobile, setOpenMobile } = useSidebar();
  const { data: categories } = useCategories();
  // Cada producto pertenece a una subcategoría: la suma de las categorías es
  // el total del catálogo, sin pedir el listado.
  const totalProducts = categories?.reduce((sum, c) => sum + c.productCount, 0);

  const closeOnMobile = () => setOpenMobile(false);
  const nav = [
    {
      href: "/products",
      label: "Productos",
      icon: PackageIcon,
      badge: totalProducts === undefined ? undefined : formatCount(totalProducts),
    },
    { href: "/categories", label: "Categorías", icon: LayersIcon },
  ];

  function handleSignOut() {
    signOut();
    router.replace("/login");
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/products" onClick={closeOnMobile}>
                <BrandMark />
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="font-semibold">Catálogo UPC</span>
                  <span className="text-xs text-sidebar-foreground/70">
                    Panel administrativo
                  </span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {isMobile && (
          <SheetClose
            className="absolute top-3 right-2 flex size-11 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label="Cerrar menú"
          >
            <XIcon className="size-[18px]" />
          </SheetClose>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/70">
            Catálogo
          </SidebarGroupLabel>
          <nav aria-label="Navegación principal">
            <SidebarMenu>
              {nav.map(({ href, label, icon: Icon, badge }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    asChild
                    tooltip={label}
                    isActive={pathname.startsWith(href)}
                  >
                    <Link href={href} onClick={closeOnMobile}>
                      <Icon />
                      <span>{label}</span>
                    </Link>
                  </SidebarMenuButton>
                  {badge && (
                    <SidebarMenuBadge className="text-sidebar-foreground/80 tabular-nums">
                      {badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <ApiHealthIndicator />
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Cerrar sesión" onClick={handleSignOut}>
              <LogOutIcon />
              <span>Cerrar sesión</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {user && (
            <SidebarMenuItem>
              <div className="flex h-12 items-center gap-2 overflow-hidden rounded-lg bg-white/8 p-2 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-0!">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#edf2f8] text-xs font-semibold text-primary">
                  {userInitials(user.username)}
                </span>
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="text-sm font-medium">
                    {ROLE_LABELS[user.role]}
                  </span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    {user.username}
                  </span>
                </span>
              </div>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
