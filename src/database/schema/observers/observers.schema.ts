import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { uuidColumn } from '../columns/uuid.column';
import {
  createdAtColumn,
  updatedAtColumn,
} from '../columns/timestamps.columns';

export const observers = sqliteTable(
  'observers',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    firstName: text('first_name').notNull(),
    paternalLastName: text('paternal_last_name').notNull(),
    maternalLastName: text('maternal_last_name'),
    isActive: integer('is_active', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    index('observers_full_name_index').on(
      table.paternalLastName,
      table.maternalLastName,
      table.firstName,
    ),
    index('observers_is_active_index').on(table.isActive),
  ],
);

export type ObserverRow = typeof observers.$inferSelect;
export type NewObserverRow = typeof observers.$inferInsert;
