import { ClipboardListIcon, HouseIcon, UsersRoundIcon, CalendarDaysIcon, MapPinnedIcon, TagsIcon, UserRoundSearchIcon, UserRoundCogIcon, FileTextIcon } from "lucide-react";
import { routes } from "@/app/router/routes";

interface NavigationItem {
  href: string;
  label: string;
  icon: typeof HouseIcon;
}

interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}

export const navigationGroups: NavigationGroup[] = [
  {
    label: "Panel",
    items: [
      { href: routes.home, label: "Inicio", icon: HouseIcon },
      { href: routes.users.root, label: "Usuarios", icon: UsersRoundIcon },
      { href: routes.audit, label: "Auditoría", icon: ClipboardListIcon },
    ],
  },
  {
    label: "Operación",
    items: [
      { href: routes.operations, label: "Operativos", icon: CalendarDaysIcon },
      { href: routes.attentionModules, label: "Módulos de atención", icon: MapPinnedIcon },
      { href: routes.attentionConcepts, label: "Conceptos de atención", icon: TagsIcon },
      { href: routes.observers, label: "Observadores", icon: UserRoundSearchIcon },
      { href: routes.observerAssignments, label: "Asignaciones", icon: UserRoundCogIcon },
      { href: routes.attentionReports, label: "Reportes de atención", icon: FileTextIcon },
    ],
  },
];

export const accountNavigation = {
  href: routes.account,
  label: "Mi cuenta",
} as const;
