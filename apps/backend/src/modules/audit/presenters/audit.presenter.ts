import type { AuditLogResponse } from '@hhpaisanos/shared';
import type { AuditLogWithActor } from '../repositories/audit.repository';

export function toAuditLogResponse(log: AuditLogWithActor): AuditLogResponse {
  return { ...log, createdAt: log.createdAt.toISOString() };
}
