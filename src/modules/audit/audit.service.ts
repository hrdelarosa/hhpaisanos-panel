import { Injectable } from '@nestjs/common';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { AuditRepository } from './repositories/audit.repository';
import type { AppendAuditLogInput } from './types/audit.types';
import type { DatabaseExecutor } from '../../database/types/database.types';

@Injectable()
export class AuditService {
  constructor(private readonly auditRepository: AuditRepository) {}

  async append(
    input: AppendAuditLogInput,
    executor?: DatabaseExecutor,
  ): Promise<void> {
    await this.auditRepository.append(
      {
        id: generateUuidV7(),
        userId: input.userId ?? null,
        sessionId: input.sessionId ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        oldValues: input.oldValues ?? null,
        newValues: input.newValues ?? null,
        ipAddress: input.ipAddress?.slice(0, 45) ?? null,
        userAgent: input.userAgent?.slice(0, 500) ?? null,
        createdAt: new Date(),
      },
      executor,
    );
  }
}
