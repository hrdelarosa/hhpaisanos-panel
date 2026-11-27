import {
  index,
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

export const attentionModules = sqliteTable(
  'attention_modules',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    name: text('name').notNull(),
    municipality: text('municipality').notNull(),
    location: text('location'),
    isActive: integer('is_active', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex('attention_modules_municipality_name_unique').on(
      table.municipality,
      table.name,
    ),
    index('attention_modules_is_active_index').on(table.isActive),
  ],
);

export type AttentionModuleRow = typeof attentionModules.$inferSelect;

export type NewAttentionModuleRow = typeof attentionModules.$inferInsert;
