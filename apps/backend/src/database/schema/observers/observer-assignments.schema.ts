import { sql } from 'drizzle-orm';

import {
  check,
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
import { operations } from '../operations/operations.schema';
import { attentionModules } from '../operations/attention-modules.schema';
import { observers } from './observers.schema';

export const observerAssignments = sqliteTable(
  'observer_assignments',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    observerId: uuidColumn('observer_id').notNull(),
    operationId: uuidColumn('operation_id').notNull(),
    moduleId: uuidColumn('module_id').notNull(),
    startDate: text('start_date').notNull(),
    endDate: text('end_date'),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex('observer_assignments_unique').on(
      table.observerId,
      table.operationId,
      table.moduleId,
      table.startDate,
    ),
    index('observer_assignments_operation_module_index').on(
      table.operationId,
      table.moduleId,
    ),
    index('observer_assignments_observer_operation_index').on(
      table.observerId,
      table.operationId,
    ),
    index('observer_assignments_module_id_index').on(table.moduleId),
    foreignKey({
      name: 'observer_assignments_observer_id_fk',
      columns: [table.observerId],
      foreignColumns: [observers.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    foreignKey({
      name: 'observer_assignments_operation_id_fk',
      columns: [table.operationId],
      foreignColumns: [operations.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    foreignKey({
      name: 'observer_assignments_module_id_fk',
      columns: [table.moduleId],
      foreignColumns: [attentionModules.id],
    })
      .onUpdate('restrict')
      .onDelete('restrict'),
    check(
      'observer_assignments_dates_check',
      sql`
        ${table.endDate} IS NULL
        OR ${table.endDate} >= ${table.startDate}
      `,
    ),
  ],
);

export type ObserverAssignmentRow = typeof observerAssignments.$inferSelect;
export type NewObserverAssignmentRow = typeof observerAssignments.$inferInsert;
