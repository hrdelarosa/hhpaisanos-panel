import { Injectable } from '@nestjs/common';
import { and, count, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import {
  attentionConcepts,
  attentionReportDetails,
  attentionReports,
  observerAssignments,
  type NewAttentionReportRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListAttentionReportsQueryDto } from '../dto/attention-reports.dto';
import type { AttentionReportDetail } from '../models/attention-report.model';
import { AttentionReportsRepository } from './attention-reports.repository';

@Injectable()
export class DrizzleAttentionReportsRepository implements AttentionReportsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll({
    page,
    limit,
    assignmentId,
    operationId,
    observerId,
    moduleId,
    dateFrom,
    dateTo,
  }: ListAttentionReportsQueryDto) {
    const db = this.databaseService.db;
    const where = and(
      assignmentId === undefined
        ? undefined
        : eq(attentionReports.assignmentId, assignmentId),
      operationId === undefined
        ? undefined
        : eq(observerAssignments.operationId, operationId),
      observerId === undefined
        ? undefined
        : eq(observerAssignments.observerId, observerId),
      moduleId === undefined
        ? undefined
        : eq(observerAssignments.moduleId, moduleId),
      dateFrom === undefined
        ? undefined
        : gte(attentionReports.reportDate, dateFrom),
      dateTo === undefined
        ? undefined
        : lte(attentionReports.reportDate, dateTo),
    );
    const join = eq(observerAssignments.id, attentionReports.assignmentId);
    const rows = await db
      .select({ report: attentionReports })
      .from(attentionReports)
      .innerJoin(observerAssignments, join)
      .where(where)
      .orderBy(desc(attentionReports.reportDate), attentionReports.id)
      .limit(limit)
      .offset((page - 1) * limit);
    const [{ total }] = await db
      .select({ total: count() })
      .from(attentionReports)
      .innerJoin(observerAssignments, join)
      .where(where);
    const details = new Map<string, AttentionReportDetail[]>();
    if (rows.length > 0) {
      const records = await db
        .select()
        .from(attentionReportDetails)
        .where(
          inArray(
            attentionReportDetails.reportId,
            rows.map(({ report }) => report.id),
          ),
        )
        .orderBy(attentionReportDetails.conceptId);
      for (const { reportId, ...detail } of records) {
        const entries = details.get(reportId) ?? [];
        entries.push(detail);
        details.set(reportId, entries);
      }
    }
    const items = rows.map(({ report }) => ({
      ...report,
      details: details.get(report.id) ?? [],
    }));
    return { items, total, page, limit };
  }

  async findById(id: string, db: DatabaseExecutor = this.databaseService.db) {
    const rows = await db
      .select({ report: attentionReports, detail: attentionReportDetails })
      .from(attentionReports)
      .leftJoin(
        attentionReportDetails,
        eq(attentionReportDetails.reportId, attentionReports.id),
      )
      .where(eq(attentionReports.id, id))
      .orderBy(attentionReportDetails.conceptId);
    if (rows.length === 0) return null;
    const details = rows.flatMap(({ detail }) => {
      if (!detail) return [];
      return [
        {
          conceptId: detail.conceptId,
          quantity: detail.quantity,
          description: detail.description,
        },
      ];
    });
    return { ...rows[0].report, details };
  }

  findConcepts(ids: string[], db: DatabaseExecutor) {
    return db
      .select()
      .from(attentionConcepts)
      .where(inArray(attentionConcepts.id, ids));
  }

  async create(input: NewAttentionReportRow, db: DatabaseExecutor) {
    const [row] = await db.insert(attentionReports).values(input).returning();
    return row;
  }

  async update(
    id: string,
    input: Partial<Omit<NewAttentionReportRow, 'id'>>,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .update(attentionReports)
      .set(input)
      .where(eq(attentionReports.id, id))
      .returning();
    return row;
  }

  async replaceDetails(
    id: string,
    details: AttentionReportDetail[],
    db: DatabaseExecutor,
  ) {
    await db
      .delete(attentionReportDetails)
      .where(eq(attentionReportDetails.reportId, id));
    if (details.length > 0) {
      await db
        .insert(attentionReportDetails)
        .values(details.map((detail) => ({ reportId: id, ...detail })));
    }
  }

  async delete(id: string, db: DatabaseExecutor) {
    await db
      .delete(attentionReportDetails)
      .where(eq(attentionReportDetails.reportId, id));
    await db.delete(attentionReports).where(eq(attentionReports.id, id));
  }
}
