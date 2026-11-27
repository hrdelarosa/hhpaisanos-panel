import { pagination } from "@/lib/list-params";

export const auditFilters = [
  "action",
  "entityType",
  "entityId",
  "userId",
  "sessionId",
  "createdFrom",
  "createdTo",
] as const;
export type AuditFilter = (typeof auditFilters)[number];

export function readAuditParams(params: URLSearchParams) {
  const filters: Partial<Record<AuditFilter, string>> = {};
  for (const key of auditFilters) {
    const value = params.get(key)?.trim();
    if (value) filters[key] = value;
  }
  return { ...pagination(params), ...filters };
}

export function auditDateForInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 19);
}
