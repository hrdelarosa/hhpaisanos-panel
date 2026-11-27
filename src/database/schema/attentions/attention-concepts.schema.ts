import { sql } from 'drizzle-orm';
import {
  check,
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

export const attentionConcepts = sqliteTable(
  'attention_concepts',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    code: text('code').notNull(),
    name: text('name').notNull(),
    description: text('description'),
    displayOrder: integer('display_order').notNull(),
    requiresDescription: integer('requires_description', {
      mode: 'boolean',
    })
      .notNull()
      .default(false),
    isActive: integer('is_active', {
      mode: 'boolean',
    })
      .notNull()
      .default(true),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex('attention_concepts_code_unique').on(table.code),
    index('attention_concepts_active_display_order_index').on(
      table.isActive,
      table.displayOrder,
    ),
    check(
      'attention_concepts_display_order_check',
      sql`${table.displayOrder} > 0`,
    ),
  ],
);

export type AttentionConceptRow = typeof attentionConcepts.$inferSelect;
export type NewAttentionConceptRow = typeof attentionConcepts.$inferInsert;
