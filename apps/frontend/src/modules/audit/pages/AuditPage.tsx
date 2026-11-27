import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "wouter";
import { PagePagination } from "@/components/page-pagination";
import { QueryFeedback } from "@/components/query-feedback";
import { formatDate } from "@/lib/format-date";
import { queryString } from "@/lib/list-params";
import { AuditFilters } from "../components/AuditFilters";
import { auditActions, auditEntities } from "../constants/audit.constants";
import { auditQueryOptions } from "../queries/audit-query-options";
import { readAuditParams } from "../queries/audit-search-params";

export function AuditPage() {
  const [params, setParams] = useSearchParams();
  const filters = readAuditParams(params);
  const query = useQuery(auditQueryOptions(filters));
  const returnQuery = queryString(filters);

  return (
    <>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Auditoría</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Consulta los accesos y cambios del sistema.
        </p>
      </div>
      <AuditFilters params={params} limit={filters.limit} apply={(search) => setParams(search)} />
      <QueryFeedback
        pending={query.isPending}
        error={query.error}
        retry={() => void query.refetch()}
      />
      {query.data && (
        <>
          {query.data.items.length === 0 ? (
            <p className="text-muted-foreground">No se encontraron eventos.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    {["Fecha", "Acción", "Entidad", "Usuario"].map((label) => (
                      <th key={label} scope="col" className="px-4 py-3">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {query.data.items.map((log) => (
                    <tr key={log.id} className="border-t border-border">
                      <td className="px-4 py-3 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/audit/${log.id}?${returnQuery}`}
                          className="font-semibold text-primary underline"
                        >
                          {auditActions[log.action] ?? log.action}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        {auditEntities[log.entityType] ?? log.entityType}
                      </td>
                      <td className="px-4 py-3 text-xs">{log.userId ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <PagePagination
            {...query.data}
            changePage={(page) => setParams(queryString({ ...filters, page }))}
          />
        </>
      )}
    </>
  );
}
