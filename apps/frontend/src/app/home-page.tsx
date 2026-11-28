import { Link } from "wouter";
import {
  ArrowRightIcon,
  ClipboardListIcon,
  FileTextIcon,
  MapPinnedIcon,
  TagsIcon,
  UserRoundCogIcon,
  UserRoundSearchIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/app/router/routes";
import { formatOperationalDate } from "@/lib/formatters";
import { useAuth } from "@/modules/auth";
import { useDashboardOverview } from "@/modules/dashboard/hooks/useDashboardOverview";

const seasonNames = {
  easter: "Semana Santa",
  summer: "Verano",
  winter: "Invierno",
} as const;

const shortcuts = [
  { href: routes.attentionModules, label: "Módulos de atención", icon: MapPinnedIcon },
  { href: routes.attentionConcepts, label: "Conceptos de atención", icon: TagsIcon },
  { href: routes.observers, label: "Observadores", icon: UserRoundSearchIcon },
  { href: routes.observerAssignments, label: "Asignaciones", icon: UserRoundCogIcon },
  { href: routes.attentionReports, label: "Reportes de atención", icon: FileTextIcon },
  { href: routes.audit, label: "Bitácora de actividad", icon: ClipboardListIcon },
] as const;

export function HomePage() {
  const authQuery = useAuth();
  const overviewQuery = useDashboardOverview();
  const name = authQuery.data?.fullName?.split(" ")[0];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {new Intl.DateTimeFormat("es-MX", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          }).format(new Date())}
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {name ? `Hola, ${name}` : "Bienvenido"}
        </h1>
        <p className="text-muted-foreground">
          Este es el estado actual de Heroínas y Héroes Paisanos.
        </p>
      </header>

      {overviewQuery.isError ? (
        <Alert variant="destructive">
          <AlertTitle>No se pudo cargar el resumen</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>{overviewQuery.error.message}</span>
            <button
              type="button"
              className="font-medium underline underline-offset-4"
              onClick={() => void overviewQuery.refetch()}
            >
              Volver a intentar
            </button>
          </AlertDescription>
        </Alert>
      ) : null}

      <section
        aria-labelledby="active-operations-heading"
        className="grid gap-6 lg:grid-cols-[1.35fr_1fr]"
      >
        <div className="flex min-h-64 flex-col justify-between gap-8 rounded-xl bg-primary p-6 text-primary-foreground sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-primary-foreground/75">En este momento</p>
              <h2
                id="active-operations-heading"
                className="mt-1 font-heading text-2xl font-semibold"
              >
                Operativos en curso
              </h2>
            </div>
            {overviewQuery.isPending ? (
              <Skeleton className="h-7 w-20 bg-primary-foreground/20" />
            ) : overviewQuery.isError ? (
              <Badge variant="secondary">Sin datos</Badge>
            ) : (
              <Badge variant="secondary">
                {overviewQuery.data?.activeOperationCount ?? 0} activos
              </Badge>
            )}
          </div>

          {overviewQuery.isPending ? (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-5 w-2/3 bg-primary-foreground/20" />
              <Skeleton className="h-4 w-1/2 bg-primary-foreground/20" />
            </div>
          ) : overviewQuery.isError ? (
            <p className="max-w-md text-sm leading-relaxed text-primary-foreground/80">
              No fue posible consultar los operativos en este momento.
            </p>
          ) : overviewQuery.data?.activeOperations.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {overviewQuery.data.activeOperations.slice(0, 2).map((operation) => (
                <li key={operation.id} className="border-l-2 border-brand-accent pl-4">
                  <p className="font-medium">
                    {seasonNames[operation.season]} {operation.year}
                  </p>
                  <p className="mt-1 text-sm text-primary-foreground/75">
                    {formatOperationalDate(operation.startDate)} –{" "}
                    {formatOperationalDate(operation.endDate)}
                  </p>
                </li>
              ))}
              {overviewQuery.data.activeOperationCount > 2 ? (
                <li className="self-center text-sm text-primary-foreground/75">
                  Y {overviewQuery.data.activeOperationCount - 2} más
                </li>
              ) : null}
            </ul>
          ) : (
            <p className="max-w-md text-sm leading-relaxed text-primary-foreground/80">
              No hay un operativo abierto ahora. Cuando abras uno, su periodo aparecerá aquí.
            </p>
          )}

          <Link
            href={routes.operations}
            className="inline-flex w-fit items-center gap-2 text-sm font-medium underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:decoration-primary-foreground"
          >
            Ir a operativos <ArrowRightIcon aria-hidden="true" />
          </Link>
        </div>

        <article>
          <Card>
            <CardHeader>
              <CardTitle>
                <h2>Resumen del programa</h2>
              </CardTitle>
              <CardDescription>Conteos de referencia del sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="flex flex-col gap-1 py-3 pr-3 first:pt-0 sm:py-0 sm:first:pt-0">
                  <dt className="text-xs leading-snug text-muted-foreground sm:text-sm">
                    Módulos activos
                  </dt>
                  <dd className="font-heading text-3xl font-semibold tabular-nums">
                    {overviewQuery.isPending ? (
                      <Skeleton className="mt-1 h-8 w-12" />
                    ) : (
                      (overviewQuery.data?.activeModuleCount ?? "—")
                    )}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 px-3 py-3 sm:py-0">
                  <dt className="text-xs leading-snug text-muted-foreground sm:text-sm">
                    Observadores activos
                  </dt>
                  <dd className="font-heading text-3xl font-semibold tabular-nums">
                    {overviewQuery.isPending ? (
                      <Skeleton className="mt-1 h-8 w-12" />
                    ) : (
                      (overviewQuery.data?.activeObserverCount ?? "—")
                    )}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3 pl-3 last:pb-0 sm:py-0 sm:last:pb-0">
                  <dt className="text-xs leading-snug text-muted-foreground sm:text-sm">
                    Reportes registrados
                  </dt>
                  <dd className="font-heading text-3xl font-semibold tabular-nums">
                    {overviewQuery.isPending ? (
                      <Skeleton className="mt-1 h-8 w-12" />
                    ) : (
                      (overviewQuery.data?.reports.meta.total ?? "—")
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </article>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
        <article>
          <Card>
            <CardHeader>
              <CardTitle>
                <h2>Reportes recientes</h2>
              </CardTitle>
              <CardDescription>Últimos registros de atención recibidos</CardDescription>
            </CardHeader>
            <CardContent>
              {overviewQuery.isError ? (
                <p className="text-sm text-muted-foreground">
                  No se pudieron cargar los reportes recientes.
                </p>
              ) : overviewQuery.isPending ? (
                <div className="flex flex-col gap-4" aria-label="Cargando reportes">
                  {[0, 1, 2].map((row) => (
                    <div key={row} className="flex flex-col gap-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-4 w-4/5" />
                    </div>
                  ))}
                </div>
              ) : overviewQuery.data?.reports.items.length ? (
                <ul className="divide-y divide-border">
                  {overviewQuery.data.reports.items.map((report) => (
                    <li key={report.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-medium">
                        {formatOperationalDate(report.reportDate)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {report.details.length
                          ? report.details
                              .map(
                                (detail) =>
                                  `${overviewQuery.data.conceptNames.get(detail.conceptId) ?? "Concepto"}: ${detail.quantity}`,
                              )
                              .join(" · ")
                          : "Sin conceptos registrados"}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Aún no hay reportes de atención. Cuando se registre el primero, aparecerá aquí.
                </p>
              )}
            </CardContent>
          </Card>
        </article>

        <div className="flex flex-col gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold">Accesos directos</h2>
            <p className="text-sm text-muted-foreground">
              Continúa con la gestión diaria del programa.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {shortcuts.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <article className="group flex min-h-14 items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                  <Icon aria-hidden="true" className="text-primary" />
                  <span className="min-w-0 flex-1">{label}</span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  />
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
