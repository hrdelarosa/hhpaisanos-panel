import { Injectable } from '@nestjs/common';
import { and, desc, eq, gt, gte, isNull, lt, lte, ne, or } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import {
  attentionReports,
  observerAssignments,
  type NewObserverAssignmentRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListObserverAssignmentsQueryDto } from '../dto/observer-assignments.dto';
import {
  ObserverAssignmentsRepository,
  type AssignmentPeriod,
} from './observer-assignments.repository';

@Injectable()
export class DrizzleObserverAssignmentsRepository implements ObserverAssignmentsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll({
    page,
    limit,
    observerId,
    operationId,
    moduleId,
  }: ListObserverAssignmentsQueryDto) {
    const db = this.databaseService.db;
    const where = and(
      observerId === undefined
        ? undefined
        : eq(observerAssignments.observerId, observerId),
      operationId === undefined
        ? undefined
        : eq(observerAssignments.operationId, operationId),
      moduleId === undefined
        ? undefined
        : eq(observerAssignments.moduleId, moduleId),
    );
    const items = await db
      .select()
      .from(observerAssignments)
      .where(where)
      .orderBy(desc(observerAssignments.startDate), observerAssignments.id)
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(observerAssignments, where);
    return { items, total, page, limit };
  }

  async findById(id: string, db: DatabaseExecutor = this.databaseService.db) {
    const [row] = await db
      .select()
      .from(observerAssignments)
      .where(eq(observerAssignments.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(input: NewObserverAssignmentRow, db: DatabaseExecutor) {
    const [row] = await db
      .insert(observerAssignments)
      .values(input)
      .returning();
    return row;
  }

  async update(id: string, input: AssignmentPeriod, db: DatabaseExecutor) {
    const [row] = await db
      .update(observerAssignments)
      .set(input)
      .where(eq(observerAssignments.id, id))
      .returning();
    return row;
  }

  async hasOverlap(
    input: AssignmentPeriod,
    db: DatabaseExecutor,
    excludeId?: string,
  ) {
    const [row] = await db
      .select({ id: observerAssignments.id })
      .from(observerAssignments)
      .where(
        and(
          eq(observerAssignments.observerId, input.observerId),
          eq(observerAssignments.operationId, input.operationId),
          eq(observerAssignments.moduleId, input.moduleId),
          excludeId === undefined
            ? undefined
            : ne(observerAssignments.id, excludeId),
          input.endDate === null
            ? undefined
            : lte(observerAssignments.startDate, input.endDate),
          or(
            isNull(observerAssignments.endDate),
            gte(observerAssignments.endDate, input.startDate),
          ),
        ),
      )
      .limit(1);
    return row !== undefined;
  }

  async hasReports(id: string, db: DatabaseExecutor) {
    const [row] = await db
      .select({ id: attentionReports.id })
      .from(attentionReports)
      .where(eq(attentionReports.assignmentId, id))
      .limit(1);
    return row !== undefined;
  }

  async hasReportsOutsideDates(
    id: string,
    start: string,
    end: string,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .select({ id: attentionReports.id })
      .from(attentionReports)
      .where(
        and(
          eq(attentionReports.assignmentId, id),
          or(
            lt(attentionReports.reportDate, start),
            gt(attentionReports.reportDate, end),
          ),
        ),
      )
      .limit(1);
    return row !== undefined;
  }
}
