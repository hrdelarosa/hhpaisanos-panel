import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "wouter";
import { QueryFeedback } from "@/components/query-feedback";
import { formatDate } from "@/lib/format-date";
import { auditActions, auditEntities } from "../constants/audit.constants";
import { auditLogQueryOptions } from "../queries/audit-query-options";

export function AuditDetailsPage({ id }: { id: string }) {
  const query = useQuery(auditLogQueryOptions(id));
  const search = useSearch();
  const log = query.data;
  return (
    <>
      <Link
        href={search ? `/audit?${search}` : "/audit"}
        className="text-sm font-medium text-primary underline"
      >
        Volver a auditoría
      </Link>
      <QueryFeedback
        pending={query.isPending}
        error={query.error}
        retry={() => void query.refetch()}
      />
      {log && (
        <>
          <h1 className="text-3xl font-semibold tracking-tight">
            {auditActions[log.action] ?? log.action}
          </h1>
          <dl className="grid gap-4 rounded-xl border border-border bg-card p-6 text-sm sm:grid-cols-2">
            {[
              ["Fecha", formatDate(log.createdAt)],
              ["Entidad", auditEntities[log.entityType] ?? log.entityType],
              ["ID del evento", log.id],
              ["ID de la entidad", log.entityId],
              ["Usuario", log.userId],
              ["Sesión", log.sessionId],
              ["Dirección IP", log.ipAddress],
              ["Agente de usuario", log.userAgent],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1 wrap-anywhere text-muted-foreground">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-4 lg:grid-cols-2">
            <Snapshot title="Valores anteriores" values={log.oldValues} />
            <Snapshot title="Valores nuevos" values={log.newValues} />
          </div>
        </>
      )}
    </>
  );
}

function Snapshot({ title, values }: { title: string; values: Record<string, unknown> | null }) {
  return (
    <section className="min-w-0 rounded-xl border border-border bg-card p-5">
      <h2 className="font-semibold">{title}</h2>
      {values ? (
        <pre className="mt-3 overflow-auto rounded-md bg-muted p-3 text-xs">
          {JSON.stringify(values, null, 2)}
        </pre>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">Sin valores registrados.</p>
      )}
    </section>
  );
}
