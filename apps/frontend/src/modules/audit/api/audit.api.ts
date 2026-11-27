import type { AuditLogResponse, PaginatedResponse } from "@hhpaisanos/shared";
import { apiRequest } from "@/lib/api/api-client";
import { queryString } from "@/lib/list-params";
import type { readAuditParams } from "../queries/audit-search-params";

export function listAudit(filters: ReturnType<typeof readAuditParams>, signal?: AbortSignal) {
  return apiRequest<PaginatedResponse<AuditLogResponse>>(`/audit?${queryString(filters)}`, {
    signal,
  });
}

export function getAuditLog(id: string, signal?: AbortSignal) {
  return apiRequest<AuditLogResponse>(`/audit/${encodeURIComponent(id)}`, { signal });
}
