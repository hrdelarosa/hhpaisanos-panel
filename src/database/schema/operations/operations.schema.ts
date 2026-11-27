import { sql } from 'drizzle-orm';

import {
  check,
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

export const operationSeasons = ['easter', 'summer', 'winter'] as const;
export const operationStatuses = ['draft', 'active', 'closed'] as const;
export type OperationSeason = (typeof operationSeasons)[number];
export type OperationStatus = (typeof operationStatuses)[number];

export const operations = sqliteTable(
  'operations',
  {
    id: uuidColumn('id').notNull().primaryKey(),
    season: text('season', {
      enum: operationSeasons,
    }).notNull(),
    year: integer('year').notNull(),
    startDate: text('start_date').notNull(),
    endDate: text('end_date').notNull(),
    status: text('status', {
      enum: operationStatuses,
    })
      .notNull()
      .default('draft'),
    createdAt: createdAtColumn(),
    updatedAt: updatedAtColumn(),
  },
  (table) => [
    uniqueIndex('operations_season_year_unique').on(table.season, table.year),
    check(
      'operations_dates_check',
      sql`${table.endDate} >= ${table.startDate}`,
    ),
    check(
      'operations_season_check',
      sql`${table.season} IN ('easter', 'summer', 'winter')`,
    ),
    check(
      'operations_status_check',
      sql`${table.status} IN ('draft', 'active', 'closed')`,
    ),
  ],
);

export type OperationRow = typeof operations.$inferSelect;
export type NewOperationRow = typeof operations.$inferInsert;
