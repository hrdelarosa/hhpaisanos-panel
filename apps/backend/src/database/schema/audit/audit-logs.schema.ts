import { foreignKey, index, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { uuidColumn } from '../columns/uuid.column';
import { createdAtColumn } from '../columns/timestamps.columns';
import { users } from '../access/users.schema';
import { sessions } from '../access/sessions.schema';

export type AuditValues = Record<string, unknown>;

export const auditLogs = sqliteTable(
  'audit_logs',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    userId: uuidColumn('user_id'),
    sessionId: uuidColumn('session_id'),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    oldValues: text('old_values', {
      mode: 'json',
    }).$type<AuditValues>(),
    newValues: text('new_values', {
      mode: 'json',
    }).$type<AuditValues>(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    createdAt: createdAtColumn(),
  },
  (table) => [
    index('audit_logs_user_created_at_index').on(table.userId, table.createdAt),
    index('audit_logs_entity_index').on(table.entityType, table.entityId),
    index('audit_logs_action_created_at_index').on(
      table.action,
      table.createdAt,
    ),
    index('audit_logs_created_at_index').on(table.createdAt),
    foreignKey({
      name: 'audit_logs_user_id_fk',
      columns: [table.userId],
      foreignColumns: [users.id],
    })
      .onUpdate('restrict')
      .onDelete('set null'),
    foreignKey({
      name: 'audit_logs_session_id_fk',
      columns: [table.sessionId],
      foreignColumns: [sessions.id],
    })
      .onUpdate('restrict')
      .onDelete('set null'),
  ],
);

export type AuditLogRow = typeof auditLogs.$inferSelect;
export type NewAuditLogRow = typeof auditLogs.$inferInsert;
