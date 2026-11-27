import { sql } from 'drizzle-orm';
import {
  check,
  foreignKey,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';
import { uuidColumn } from '../columns/uuid.column';
import { attentionReports } from './attention-reports.schema';
import { attentionConcepts } from './attention-concepts.schema';

export const attentionReportDetails = sqliteTable(
  'attention_report_details',
  {
    reportId: uuidColumn('report_id').notNull(),
    conceptId: uuidColumn('concept_id').notNull(),
    quantity: integer('quantity').notNull(),
    description: text('description'),
  },
  (table) => [
    primaryKey({
      name: 'attention_report_details_pk',
      columns: [table.reportId, table.conceptId],
    }),
    index('attention_report_details_concept_id_index').on(table.conceptId),
    foreignKey({
      name: 'attention_report_details_report_id_fk',
      columns: [table.reportId],
      foreignColumns: [attentionReports.id],
    })
      .onUpdate('restrict')
      .onDelete('cascade'),
    foreignKey({
      name: 'attention_report_details_concept_id_fk',
      columns: [table.conceptId],
      foreignColumns: [attentionConcepts.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    check(
      'attention_report_details_quantity_check',
      sql`
        ${table.quantity} > 0
        AND typeof(${table.quantity}) = 'integer'
      `,
    ),
  ],
);

export type AttentionReportDetailRow =
  typeof attentionReportDetails.$inferSelect;
export type NewAttentionReportDetailRow =
  typeof attentionReportDetails.$inferInsert;
