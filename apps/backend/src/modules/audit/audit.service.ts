import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { AuditRepository } from './repositories/audit.repository';
import type { AppendAuditLogInput } from './types/audit.types';
import type { DatabaseExecutor } from '../../database/types/database.types';
import type { AuditValues } from '../../database/schema';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import type { AuditAction } from './constants/audit-actions';
import type { AuditEntityType } from './constants/audit-entity-types';
import type { ListAuditQueryDto } from './dto/list-audit-query.dto';

@Injectable()
export class AuditService {
  constructor(private readonly auditRepository: AuditRepository) {}

  findAll(query: ListAuditQueryDto) {
    if (
      query.createdFrom &&
      query.createdTo &&
      query.createdFrom > query.createdTo
    ) {
      throw new BadRequestException(
        'La fecha final debe ser igual o posterior a la inicial',
      );
    }
    return this.auditRepository.findAll(query);
  }

  async findById(id: string) {
    const log = await this.auditRepository.findById(id);
    if (!log)
      throw new NotFoundException('Registro de auditoría no encontrado');
    return log;
  }

  recordChange(
    actor: AuthenticatedUserModel,
    action: AuditAction,
    entityType: AuditEntityType,
    entityId: string,
    executor: DatabaseExecutor,
    values: { before?: AuditValues; after?: AuditValues } = {},
  ): Promise<void> {
    return this.append(
      {
        userId: actor.userId,
        sessionId: actor.sessionId,
        action,
        entityType,
        entityId,
        oldValues: values.before,
        newValues: values.after,
      },
      executor,
    );
  }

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
