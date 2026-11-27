import type { AuthMeResponse } from "@hhpaisanos/shared";
import type { PropsWithChildren } from "react";
import { Link, useLocation } from "wouter";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useLogout } from "@/modules/auth";
import { AppSidebar } from "./AppSidebar";
import { accountNavigation, isCurrentSection, panelNavigation } from "./panel-navigation";

export function AppLayout({ children, user }: PropsWithChildren<{ user: AuthMeResponse }>) {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, "") || "/";
  const logout = useLogout();

  return (
    <TooltipProvider>
      <SidebarProvider>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-3"
        >
          Saltar al contenido
        </a>
        <AppSidebar
          user={user}
          path={path}
          isLoggingOut={logout.isPending}
          signOut={() => logout.mutate(false)}
        />
        <SidebarInset className="min-w-0">
          <PanelHeader path={path} />
          <div
            id="contenido"
            tabIndex={-1}
            className="mx-auto grid w-full min-w-0 max-w-6xl scroll-mt-4 gap-6 px-5 py-8 wrap-anywhere sm:px-8"
          >
            {logout.error && (
              <p role="alert" className="text-sm text-destructive">
                {logout.error.message}
              </p>
            )}
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

function PanelHeader({ path }: { path: string }) {
  const { isMobile, open, openMobile } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  const section = [...panelNavigation, accountNavigation].find(({ href }) =>
    isCurrentSection(path, href),
  );
  const detail = path.startsWith("/users/")
    ? path === "/users/new"
      ? "Nuevo usuario"
      : "Detalle de usuario"
    : path.startsWith("/audit/")
      ? "Detalle de evento"
      : undefined;
  const page = detail ?? section?.label ?? "Página no encontrada";

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex min-h-15 w-full max-w-6xl items-center gap-3 px-5 sm:px-8">
        <SidebarTrigger
          className="size-11 shrink-0"
          aria-label={expanded ? "Cerrar navegación" : "Abrir navegación"}
          aria-controls={!isMobile || openMobile ? "panel-sidebar" : undefined}
          aria-expanded={expanded}
        />
        <Separator orientation="vertical" className="data-vertical:h-5 data-vertical:self-center" />
        <Breadcrumb aria-label="Ubicación actual" className="min-w-0">
          <BreadcrumbList>
            {detail && section && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    className="inline-flex min-h-11 items-center"
                    render={<Link href={section.href} />}
                  >
                    {section.label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage>{page}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  );
}
