import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export interface BreadcrumbEntry {
  label: string;
  href?: string;
}

interface AppHeaderProps {
  /** Ruta de migas; la última es la página actual. */
  breadcrumb: BreadcrumbEntry[];
  /** Acciones que se muestran solo en mobile, a la derecha. */
  mobileActions?: ReactNode;
}

/**
 * Barra superior del panel. En escritorio contrae la sidebar y muestra las
 * migas; en mobile abre el menú (Sheet) y muestra solo el título.
 */
export function AppHeader({ breadcrumb, mobileActions }: AppHeaderProps) {
  const current = breadcrumb.at(-1);
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b px-2 md:h-16 md:gap-2 md:px-4">
      <SidebarTrigger className="size-11 md:size-8 [&_svg]:size-5 md:[&_svg]:size-4" />
      <Separator
        orientation="vertical"
        className="mx-1 hidden data-vertical:h-4 data-vertical:self-center md:block"
      />
      <Breadcrumb className="hidden min-w-0 md:block">
        <BreadcrumbList>
          {breadcrumb.map((entry, i) => (
            <Fragment key={`${entry.label}-${i}`}>
              {i > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem className="min-w-0">
                {i === breadcrumb.length - 1 ? (
                  <BreadcrumbPage className="truncate">{entry.label}</BreadcrumbPage>
                ) : entry.href ? (
                  <BreadcrumbLink asChild>
                    <Link href={entry.href}>{entry.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <span>{entry.label}</span>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <span className="truncate text-base font-semibold md:hidden">
        {current?.label}
      </span>
      {mobileActions && (
        <div className="ml-auto flex items-center md:hidden">{mobileActions}</div>
      )}
    </header>
  );
}
