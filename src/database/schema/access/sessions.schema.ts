import { sql } from 'drizzle-orm';

import {
  check,
  foreignKey,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { uuidColumn } from '../columns/uuid.column';
import { createdAtColumn } from '../columns/timestamps.columns';
import { users } from './users.schema';

export const sessions = sqliteTable(
  'sessions',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    userId: uuidColumn('user_id').notNull(),
    tokenHash: text('token_hash').notNull(),
    createdAt: createdAtColumn(),
    lastActivityAt: integer('last_activity_at', {
      mode: 'timestamp_ms',
    }).notNull(),
    idleExpiresAt: integer('idle_expires_at', {
      mode: 'timestamp_ms',
    }).notNull(),
    absoluteExpiresAt: integer('absolute_expires_at', {
      mode: 'timestamp_ms',
    }).notNull(),
    revokedAt: integer('revoked_at', {
      mode: 'timestamp_ms',
    }),
    revokedBy: uuidColumn('revoked_by'),
    revokedReason: text('revoked_reason'),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
  },
  (table) => [
    uniqueIndex('sessions_token_hash_unique').on(table.tokenHash),
    index('sessions_user_id_revoked_at_absolute_expires_at_index').on(
      table.userId,
      table.revokedAt,
      table.absoluteExpiresAt,
    ),
    index('sessions_idle_expires_at_index').on(table.idleExpiresAt),
    index('sessions_absolute_expires_at_index').on(table.absoluteExpiresAt),
    foreignKey({
      name: 'sessions_user_id_users_id_fk',
      columns: [table.userId],
      foreignColumns: [users.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    foreignKey({
      name: 'sessions_revoked_by_users_id_fk',
      columns: [table.revokedBy],
      foreignColumns: [users.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    check(
      'sessions_token_hash_length_check',
      sql`length(${table.tokenHash}) = 64`,
    ),
    check(
      'sessions_expiration_check',
      sql`
        ${table.createdAt} <= ${table.lastActivityAt}
        AND ${table.lastActivityAt} <= ${table.idleExpiresAt}
        AND ${table.idleExpiresAt} <= ${table.absoluteExpiresAt}
      `,
    ),
  ],
);

export type SessionRow = typeof sessions.$inferSelect;
export type NewSessionRow = typeof sessions.$inferInsert;
