import type { AuthMeResponse } from "@hhpaisanos/shared";
import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react";
import { Link } from "wouter";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { accountNavigation, isCurrentSection, panelNavigation } from "./panel-navigation";

export function AppSidebar({
  user,
  path,
  isLoggingOut,
  signOut,
}: {
  user: AuthMeResponse;
  path: string;
  isLoggingOut: boolean;
  signOut: () => void;
}) {
  const { isMobile, open, setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => Array.from(name)[0])
    .join("")
    .toLocaleUpperCase("es-MX");
  const AccountIcon = accountNavigation.icon;

  return (
    <Sidebar id="panel-sidebar" variant="inset" inert={!isMobile && !open}>
      <SidebarHeader className={isMobile ? "pt-4 pr-14 pb-4 pl-4" : "p-4"}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="h-auto min-h-12"
              render={<Link href="/" onClick={closeMobile} />}
            >
              <img
                src="/favicon.png"
                width={36}
                height={36}
                alt=""
                className="size-9 shrink-0 rounded-md"
              />
              <span className="min-w-0 flex-1 text-left leading-snug">
                <span className="block font-semibold whitespace-normal" translate="no">
                  Heroínas y Héroes Paisanos
                </span>
                <span className="block text-xs text-muted-foreground">INM Guerrero</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="overscroll-contain">
        <SidebarGroup className="px-4 py-4">
          <SidebarGroupContent>
            <nav aria-label="Navegación principal">
              <SidebarMenu className="gap-2">
                {panelNavigation.map(({ href, label, icon: Icon }) => {
                  const active = isCurrentSection(path, href);
                  return (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton
                        size="lg"
                        isActive={active}
                        className="min-h-11 gap-3 px-3 data-[active=true]:font-semibold"
                        render={
                          <Link
                            href={href}
                            aria-current={path === href ? "page" : active ? "location" : undefined}
                            onClick={(event) => {
                              if (
                                !event.metaKey &&
                                !event.ctrlKey &&
                                !event.shiftKey &&
                                !event.altKey
                              )
                                closeMobile();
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
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="min-h-12"
                    aria-label={`Menú de cuenta de ${user.fullName}`}
                  />
                }
              >
                <Avatar aria-hidden="true">
                  <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="grid min-w-0 flex-1 text-left leading-tight">
                  <span className="truncate font-medium">{user.fullName}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.username}</span>
                </span>
                <ChevronsUpDownIcon aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end" className="min-w-48">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    className="min-h-11"
                    render={<Link href={accountNavigation.href} onClick={closeMobile} />}
                  >
                    <AccountIcon aria-hidden="true" />
                    {accountNavigation.label}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    className="min-h-11"
                    variant="destructive"
                    disabled={isLoggingOut}
                    onClick={signOut}
                  >
                    <LogOutIcon aria-hidden="true" />
                    {isLoggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
