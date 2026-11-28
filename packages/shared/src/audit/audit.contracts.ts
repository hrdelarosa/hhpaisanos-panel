import type { PaginatedResponse } from '../common'

export const AUDIT_ACTIONS = [
  'LOGIN',
  'LOGIN_FAILED',
  'LOGOUT',
  'LOGOUT_ALL',
  'SESSION_REVOKED',
  'PASSWORD_CHANGED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_ACTIVATED',
  'USER_DEACTIVATED',
  'OPERATION_CREATED',
  'OPERATION_UPDATED',
  'OPERATION_OPENED',
  'OPERATION_CLOSED',
  'MODULE_CREATED',
  'MODULE_UPDATED',
  'OBSERVER_CREATED',
  'OBSERVER_UPDATED',
  'ASSIGNMENT_CREATED',
  'ASSIGNMENT_UPDATED',
  'CONCEPT_CREATED',
  'CONCEPT_UPDATED',
  'REPORT_CREATED',
  'REPORT_UPDATED',
  'REPORT_DELETED',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export const AUDIT_ENTITY_TYPES = [
  'AUTH',
  'USER',
  'SESSION',
  'OPERATION',
  'ATTENTION_MODULE',
  'OBSERVER',
  'OBSERVER_ASSIGNMENT',
  'ATTENTION_CONCEPT',
  'ATTENTION_REPORT',
] as const

export type AuditEntityType = (typeof AUDIT_ENTITY_TYPES)[number]

export interface AuditLogResponse {
  id: string
  userId: string | null
  sessionId: string | null
  action: string
  entityType: string
  entityId: string | null
  oldValues: Record<string, unknown> | null
  newValues: Record<string, unknown> | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  actor: AuditActorResponse | null
}

export interface AuditActorResponse {
  id: string
  username: string
  fullName: string
}

export type AuditLogsResponse = PaginatedResponse<AuditLogResponse>
