import {
  foreignKey,
  index,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { uuidColumn } from '../columns/uuid.column';
import {
  createdAtColumn,
  updatedAtColumn,
} from '../columns/timestamps.columns';
import { users } from '../access/users.schema';
import { observerAssignments } from '../observers/observer-assignments.schema';

export const attentionReports = sqliteTable(
  'attention_reports',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    assignmentId: uuidColumn('assignment_id').notNull(),
    reportDate: text('report_date').notNull(),
    notes: text('notes'),
    createdBy: uuidColumn('created_by').notNull(),
    updatedBy: uuidColumn('updated_by'),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex('attention_reports_assignment_date_unique').on(
      table.assignmentId,
      table.reportDate,
    ),
    index('attention_reports_report_date_index').on(table.reportDate),
    index('attention_reports_created_by_index').on(table.createdBy),
    foreignKey({
      name: 'attention_reports_assignment_id_fk',
      columns: [table.assignmentId],
      foreignColumns: [observerAssignments.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    foreignKey({
      name: 'attention_reports_created_by_fk',
      columns: [table.createdBy],
      foreignColumns: [users.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    foreignKey({
      name: 'attention_reports_updated_by_fk',
      columns: [table.updatedBy],
      foreignColumns: [users.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
  ],
);

export type AttentionReportRow = typeof attentionReports.$inferSelect;
export type NewAttentionReportRow = typeof attentionReports.$inferInsert;
