import { ClipboardListIcon, HouseIcon, UserRoundIcon, UsersRoundIcon } from "lucide-react";

export const panelNavigation = [
  { href: "/", label: "Inicio", icon: HouseIcon },
  { href: "/users", label: "Usuarios", icon: UsersRoundIcon },
  { href: "/audit", label: "Auditoría", icon: ClipboardListIcon },
] as const;

export const accountNavigation = {
  href: "/account",
  label: "Mi cuenta",
  icon: UserRoundIcon,
} as const;

export function isCurrentSection(path: string, href: string) {
  return path === href || (href !== "/" && path.startsWith(href + "/"));
}
