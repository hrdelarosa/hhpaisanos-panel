import { accountNavigation, navigationGroups } from "@/config/sidebar-routes";
import { routes } from "@/app/router/routes";

export interface BreadcrumbEntry {
  label: string;
  href?: string;
}

const sectionRoutes = [...navigationGroups.flatMap((group) => group.items), accountNavigation];

export function getBreadcrumbEntries(location: string): BreadcrumbEntry[] {
  const pathname = location.split(/[?#]/, 1)[0].replace(/\/+$/, "") || routes.home;
  const section = sectionRoutes.find(
    ({ href }) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)),
  );

  if (!section) return [{ label: "Inicio", href: routes.home }];
  if (pathname === section.href) return [{ label: section.label }];
  if (section.href !== routes.audit || !pathname.startsWith(`${routes.audit}/`)) {
    return [{ label: "Inicio", href: routes.home }];
  }

  return [
    { label: "Inicio", href: routes.home },
    { label: section.label, href: section.href },
    { label: "Detalle de evento" },
  ];
}
