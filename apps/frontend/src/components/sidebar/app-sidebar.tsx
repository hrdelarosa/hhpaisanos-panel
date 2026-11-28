import type { ComponentProps } from "react";
import { LogOutIcon } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { navigationGroups } from "@/config/sidebar-routes";
import { useLogout } from "@/modules/auth";

export function AppSidebar({ ...props }: ComponentProps<typeof Sidebar>) {
  const [location] = useLocation();
  const logout = useLogout();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar id="panel-sidebar" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Inicio de Heroínas y Héroes Paisanos"
              render={<Link href="/" onClick={() => setOpenMobile(false)} />}
            >
              <img
                src="/favicon.png"
                width={32}
                height={32}
                alt=""
                className="size-8 shrink-0 rounded-md object-cover"
              />
              <span className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate font-semibold" translate="no">
                  Heroínas y Héroes
                </span>
                <span className="truncate font-semibold">Paisanos</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Navegación principal">
          {navigationGroups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map(({ href, label, icon: Icon }) => {
                    const active =
                      location === href || (href !== "/" && location.startsWith(`${href}/`));
                    return (
                      <SidebarMenuItem key={href}>
                        <SidebarMenuButton
                          isActive={active}
                          tooltip={label}
                          render={
                            <Link
                              href={href}
                              aria-current={
                                location === href ? "page" : active ? "location" : undefined
                              }
                              onClick={(event) => {
                                if (
                                  !event.metaKey &&
                                  !event.ctrlKey &&
                                  !event.shiftKey &&
                                  !event.altKey
                                )
                                  setOpenMobile(false);
                              }}
                            />
                          }
                        >
                          <Icon aria-hidden="true" />
                          <span>{label}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="ml-auto h-4 w-0.5 flex-none rounded-full bg-sidebar-primary"
                            />
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Cerrar sesión"
              className="font-medium hover:bg-destructive/5 hover:text-destructive cursor-pointer"
              disabled={logout.isPending}
              onClick={() => logout.mutate(false)}
            >
              <LogOutIcon aria-hidden="true" />
              <span>{logout.isPending ? "Cerrando sesión…" : `Cerrar sesión`}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {logout.error && (
          <p role="alert" className="px-2 text-xs text-destructive">
            {logout.error.message}
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
