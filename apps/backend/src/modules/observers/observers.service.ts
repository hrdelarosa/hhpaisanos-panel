import { Injectable, NotFoundException } from '@nestjs/common';
import type { ActivePageQueryDto } from '../../common/dto/active-page-query.dto';
import { assertChanges } from '../../common/dto/operational-fields';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { DatabaseService } from '../../database/database.service';
import type { DatabaseExecutor } from '../../database/types/database.types';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import { CreateObserverDto, UpdateObserverDto } from './dto/observers.dto';
import { ObserversRepository } from './repositories/observers.repository';

@Injectable()
export class ObserversService {
  constructor(
    private readonly repository: ObserversRepository,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  findAll(query: ActivePageQueryDto) {
    return this.repository.findAll(query);
  }

  async findById(id: string, db?: DatabaseExecutor) {
    const row = await this.repository.findById(id, db);
    if (!row) throw new NotFoundException('Observador no encontrado');
    return row;
  }

  create(dto: CreateObserverDto, actor: AuthenticatedUserModel) {
    return this.databaseService.db.transaction(async (tx) => {
      const row = await this.repository.create(
        { ...dto, id: generateUuidV7() },
        tx,
      );
      await this.auditService.recordChange(
        actor,
        AuditAction.OBSERVER_CREATED,
        AuditEntityType.OBSERVER,
        row.id,
        tx,
        { after: row },
      );
      return row;
    });
  }

  update(id: string, dto: UpdateObserverDto, actor: AuthenticatedUserModel) {
    assertChanges(dto);
    return this.databaseService.db.transaction(async (tx) => {
      const before = await this.findById(id, tx);
      const after = await this.repository.update(id, dto, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.OBSERVER_UPDATED,
        AuditEntityType.OBSERVER,
        id,
        tx,
        { before, after },
      );
      return after;
    });
  }
}
