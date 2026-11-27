import type { AuditAction } from '../constants/audit-actions';
import type { AuditEntityType } from '../constants/audit-entity-types';
import type { AuditValues } from '../../../database/schema';

export interface AppendAuditLogInput {
  userId?: string | null;
  sessionId?: string | null;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string | null;
  oldValues?: AuditValues | null;
  newValues?: AuditValues | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuditFilters {
  action?: AuditAction;
  entityType?: AuditEntityType;
  entityId?: string;
  userId?: string;
  sessionId?: string;
  createdFrom?: Date;
  createdTo?: Date;
}
