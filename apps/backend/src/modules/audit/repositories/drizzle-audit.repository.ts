import { Injectable } from '@nestjs/common';
import { and, desc, eq, getTableColumns, gte, lte } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import { auditLogs, type NewAuditLogRow } from '../../../database/schema';
import { users } from '../../../database/schema/access/users.schema';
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
      .select({
        ...getTableColumns(auditLogs),
        actor: { id: users.id, username: users.username, fullName: users.fullName },
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
      .where(where)
      .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(auditLogs, where);
    return { items, total, page, limit };
  }

  async findById(id: string) {
    const [row] = await this.databaseService.db
      .select({
        ...getTableColumns(auditLogs),
        actor: { id: users.id, username: users.username, fullName: users.fullName },
      })
      .from(auditLogs)
      .leftJoin(users, eq(auditLogs.userId, users.id))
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
