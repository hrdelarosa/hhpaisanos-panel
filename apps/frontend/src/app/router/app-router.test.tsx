import type { AuthMeResponse } from "@hhpaisanos/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vite-plus/test";
import { Router } from "wouter";
import { authQueryKeys } from "@/modules/auth";
import { AppRouter } from "./app-router";

const user = { id: "test-id", username: "primer.usuario", fullName: "Primer Usuario" };

function renderRoute(path: string, session: AuthMeResponse | null) {
  const client = new QueryClient();
  client.setQueryData(authQueryKeys.currentUser(), session);
  const context: { redirectTo?: string } = {};
  const html = renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <Router ssrPath={path} ssrContext={context}>
        <AppRouter />
      </Router>
    </QueryClientProvider>,
  );
  client.clear();
  return { html, redirectTo: context.redirectTo };
}

it("requiere sesión para consultar la bitácora y conserva sus filtros", () => {
  expect(renderRoute("/audit?page=2", null).redirectTo).toBe("/login?returnTo=%2Faudit%3Fpage%3D2");
});

it("redirige al destino original si la sesión ya está iniciada", () => {
  expect(renderRoute("/login?returnTo=%2Fusers", user).redirectTo).toBe("/users");
});

it("distingue la sección activa de la página actual en el detalle de usuario", () => {
  const { html } = renderRoute("/users/new", user);
  expect(html).toContain('aria-current="location"');
  expect(html).toMatch(/aria-current="page"[^>]*>Nuevo usuario/);
  expect(html).toContain('aria-controls="panel-sidebar"');
  expect(html).toContain('href="#contenido"');
});

it.each([
  ["/", "Te damos la bienvenida"],
  ["/users", "Nuevo usuario"],
  ["/audit", "Aplicar filtros"],
  ["/account", "Cambiar contraseña"],
])("monta la página protegida %s", (path, text) => {
  const { html, redirectTo } = renderRoute(path, user);
  expect(redirectTo).toBeUndefined();
  expect(html).toContain(text);
});
