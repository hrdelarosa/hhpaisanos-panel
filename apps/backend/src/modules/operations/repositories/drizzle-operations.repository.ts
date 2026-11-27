import { Injectable } from '@nestjs/common';
import { and, desc, eq, gt, lt, or } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import {
  attentionReports,
  observerAssignments,
  operations,
  type NewOperationRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListOperationsQueryDto } from '../dto/operations.dto';
import { OperationsRepository } from './operations.repository';

@Injectable()
export class DrizzleOperationsRepository implements OperationsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll({ page, limit, status, season }: ListOperationsQueryDto) {
    const db = this.databaseService.db;
    const where = and(
      status === undefined ? undefined : eq(operations.status, status),
      season === undefined ? undefined : eq(operations.season, season),
    );
    const items = await db
      .select()
      .from(operations)
      .where(where)
      .orderBy(desc(operations.startDate), operations.id)
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(operations, where);
    return { items, total, page, limit };
  }

  async findById(id: string, db: DatabaseExecutor = this.databaseService.db) {
    const [row] = await db
      .select()
      .from(operations)
      .where(eq(operations.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(input: NewOperationRow, db: DatabaseExecutor) {
    const [row] = await db.insert(operations).values(input).returning();
    return row;
  }

  async update(
    id: string,
    input: Partial<Omit<NewOperationRow, 'id'>>,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .update(operations)
      .set(input)
      .where(eq(operations.id, id))
      .returning();
    return row;
  }

  async hasRecordsOutsideDates(
    id: string,
    start: string,
    end: string,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .select({ id: observerAssignments.id })
      .from(observerAssignments)
      .leftJoin(
        attentionReports,
        eq(attentionReports.assignmentId, observerAssignments.id),
      )
      .where(
        and(
          eq(observerAssignments.operationId, id),
          or(
            lt(observerAssignments.startDate, start),
            gt(observerAssignments.startDate, end),
            gt(observerAssignments.endDate, end),
            lt(attentionReports.reportDate, start),
            gt(attentionReports.reportDate, end),
          ),
        ),
      )
      .limit(1);
    return row !== undefined;
  }
}
