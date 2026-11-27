import type { HealthResponse } from "@hhpaisanos/shared";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api/api-client";

export function HomePage() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => apiRequest<HealthResponse>("/health", { signal }),
    retry: false,
    refetchOnWindowFocus: false,
  });

  const connected = health.data?.status === "ok" && !health.isError;
  const status = health.isFetching
    ? "Comprobando conexión…"
    : connected
      ? "API disponible"
      : "API no disponible";

  return (
    <>
      <header className="border-b-2 border-brand-accent bg-primary-strong text-white">
        <div className="mx-auto max-w-5xl px-6 py-5 font-semibold sm:px-10">
          Heroínas y Héroes Paisanos
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-18">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Panel de gestión</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Gestión de operativos y atenciones del programa Heroínas y Héroes Paisanos.
        </p>
        <section
          aria-labelledby="connection-title"
          className="mt-9 max-w-xl rounded-xl border border-border bg-card p-6 sm:p-8"
        >
          <h2 id="connection-title" className="text-lg font-semibold">
            Conexión con el backend
          </h2>
          <p
            role="status"
            className={`mt-3 text-sm font-medium ${health.isFetching ? "text-muted-foreground" : connected ? "text-success" : "text-destructive"}`}
          >
            {status}
          </p>
          <Button
            type="button"
            className="mt-5 min-h-11 rounded-lg px-4 font-semibold hover:bg-primary-strong"
            disabled={health.isFetching}
            onClick={() => void health.refetch()}
          >
            Volver a comprobar
          </Button>
        </section>
      </main>
    </>
  );
}
