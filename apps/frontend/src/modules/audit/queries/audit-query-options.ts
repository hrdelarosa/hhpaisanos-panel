import { queryOptions } from "@tanstack/react-query";
import { getAuditLog, listAudit } from "../api/audit.api";

export function auditQueryOptions(filters: Parameters<typeof listAudit>[0]) {
  return queryOptions({
    queryKey: ["audit", "list", filters],
    queryFn: ({ signal }) => listAudit(filters, signal),
  });
}

export function auditLogQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["audit", "detail", id],
    queryFn: ({ signal }) => getAuditLog(id, signal),
  });
}
