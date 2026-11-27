import type { AuditLogResponse } from '@hhpaisanos/shared';
import type { AuditLogRow } from '../../../database/schema';

export function toAuditLogResponse(log: AuditLogRow): AuditLogResponse {
  return { ...log, createdAt: log.createdAt.toISOString() };
}
