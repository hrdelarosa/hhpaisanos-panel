import { describe, expect, it } from "vite-plus/test";
import { getBreadcrumbEntries } from "@/lib/site-header-breadcrumb.utils";

describe("getBreadcrumbEntries", () => {
  it("shows the current top level page", () => {
    expect(getBreadcrumbEntries("/")).toEqual([{ label: "Inicio" }]);
    expect(getBreadcrumbEntries("/users")).toEqual([{ label: "Usuarios" }]);
  });

  it("builds the audit detail hierarchy", () => {
    expect(getBreadcrumbEntries("/audit/42")).toEqual([
      { label: "Inicio", href: "/" },
      { label: "Auditoría", href: "/audit" },
      { label: "Detalle de evento" },
    ]);
  });

  it("falls back to home for unknown routes", () => {
    expect(getBreadcrumbEntries("/unknown/route")).toEqual([{ label: "Inicio", href: "/" }]);
  });
});
