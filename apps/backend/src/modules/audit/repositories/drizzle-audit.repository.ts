import { Injectable } from '@nestjs/common';
import { and, desc, eq, gte, lte } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import { auditLogs, type NewAuditLogRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListAuditQueryDto } from '../dto/list-audit-query.dto';
import { AuditRepository } from './audit.repository';

@Injectable()
export class DrizzleAuditRepository implements AuditRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll(query: ListAuditQueryDto) {
    const {
      page,
      limit,
      action,
      entityType,
      entityId,
      userId,
      sessionId,
      createdFrom,
      createdTo,
    } = query;
    const db = this.databaseService.db;
    const where = and(
      action ? eq(auditLogs.action, action) : undefined,
      entityType ? eq(auditLogs.entityType, entityType) : undefined,
      entityId ? eq(auditLogs.entityId, entityId) : undefined,
      userId ? eq(auditLogs.userId, userId) : undefined,
      sessionId ? eq(auditLogs.sessionId, sessionId) : undefined,
      createdFrom ? gte(auditLogs.createdAt, createdFrom) : undefined,
      createdTo ? lte(auditLogs.createdAt, createdTo) : undefined,
    );
    const items = await db
      .select()
      .from(auditLogs)
      .where(where)
      .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(auditLogs, where);
    return { items, total, page, limit };
  }

  async findById(id: string) {
    const [row] = await this.databaseService.db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.id, id))
      .limit(1);
    return row ?? null;
  }

  async append(
    input: NewAuditLogRow,
    executor?: DatabaseExecutor,
  ): Promise<void> {
    const db = executor ?? this.databaseService.db;

    await db.insert(auditLogs).values(input);
  }
}
