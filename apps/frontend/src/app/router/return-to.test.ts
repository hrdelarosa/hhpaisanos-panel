import { expect, it } from "vite-plus/test";
import { safeReturnTo } from "./return-to";

it("conserva la ruta y los filtros al volver de iniciar sesión", () => {
  expect(safeReturnTo("/audit?page=2&action=LOGIN")).toBe("/audit?page=2&action=LOGIN");
});

it.each([
  null,
  "https://example.com",
  "//example.com",
  "/\\example.com",
  "/.//example.com",
  "/login?returnTo=%2Faudit",
])("usa el inicio para un destino de retorno inválido %s", (destination) =>
  expect(safeReturnTo(destination)).toBe("/"),
);
