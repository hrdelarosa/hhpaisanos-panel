import {
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { uuidColumn } from '../columns/uuid.column';
import {
  createdAtColumn,
  updatedAtColumn,
} from '../columns/timestamps.columns';

export const users = sqliteTable(
  'users',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    username: text('username').notNull(),
    fullName: text('full_name').notNull(),
    password: text('password').notNull(),
    isActive: integer('is_active', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    lastLoginAt: integer('last_login_at', {
      mode: 'timestamp_ms',
    }),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [uniqueIndex('users_username_unique').on(table.username)],
);

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
