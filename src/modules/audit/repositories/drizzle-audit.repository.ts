import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../database/database.service';
import { auditLogs, type NewAuditLogRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import { AuditRepository } from './audit.repository';

@Injectable()
export class DrizzleAuditRepository implements AuditRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async append(
    input: NewAuditLogRow,
    executor?: DatabaseExecutor,
  ): Promise<void> {
    const db = executor ?? this.databaseService.db;

    await db.insert(auditLogs).values(input);
  }
}
