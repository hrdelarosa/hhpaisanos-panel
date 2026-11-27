import type { AuthMeResponse } from "@hhpaisanos/shared";
import type { PropsWithChildren } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/modules/auth";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/users", label: "Usuarios" },
  { href: "/audit", label: "Auditoría" },
  { href: "/account", label: "Mi cuenta" },
];

export function AppLayout({ children, user }: PropsWithChildren<{ user: AuthMeResponse }>) {
  const [path] = useLocation();
  const logout = useLogout();
  return (
    <div className="min-h-svh">
      <header className="border-b-2 border-brand-accent bg-primary-strong text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="font-semibold">
            Heroínas y Héroes Paisanos
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm">{user.fullName}</span>
            <Button
              variant="secondary"
              disabled={logout.isPending}
              onClick={() => logout.mutate(false)}
            >
              {logout.isPending ? "Cerrando sesión…" : "Cerrar sesión"}
            </Button>
          </div>
        </div>
      </header>
      <nav aria-label="Panel" className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5 py-2 sm:px-8">
          {links.map(({ href, label }) => {
            const active = path === href || (href !== "/" && path.startsWith(href + "/"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium ${active ? "bg-secondary text-secondary-foreground" : "hover:bg-muted"}`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
      <main className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8">
        {logout.error && (
          <p role="alert" className="text-sm text-destructive">
            {logout.error.message}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
