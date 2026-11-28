import type { AuthMeResponse } from "@hhpaisanos/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vite-plus/test";
import { Router } from "wouter";
import { NuqsAdapter } from "nuqs/adapters/react";
import { authQueryKeys } from "@/modules/auth";
import { AppRouter } from "./app-router";

const user = { id: "test-id", username: "primer.usuario", fullName: "Primer Usuario" };

function renderRoute(path: string, session: AuthMeResponse | null) {
  const client = new QueryClient();
  client.setQueryData(authQueryKeys.currentUser(), session);
  const context: { redirectTo?: string } = {};
  const html = renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <NuqsAdapter>
        <Router ssrPath={path} ssrContext={context}>
          <AppRouter />
        </Router>
      </NuqsAdapter>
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

it("redirige los enlaces antiguos al detalle de auditoría al panel lateral", () => {
  expect(renderRoute("/audit/registro-123", user).redirectTo).toBe("/audit?details=registro-123");
});

it("mantiene las acciones de usuario dentro del listado", () => {
  const { html } = renderRoute("/users", user);
  expect(html).toContain('aria-current="page"');
  expect(html).toContain("Crear usuario");
  expect(html).toContain('aria-controls="panel-sidebar"');
  expect(html).toContain('href="#contenido"');
});

it.each([
  ["/", "Hola, Primer"],
  ["/users", "Crear usuario"],
  ["/audit", "Filtros"],
  ["/account", "Cambiar contraseña"],
])("monta la página protegida %s", (path, text) => {
  const { html, redirectTo } = renderRoute(path, user);
  expect(redirectTo).toBeUndefined();
  expect(html).toContain(text);
});
