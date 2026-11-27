import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ActivePageQueryDto } from '../../common/dto/active-page-query.dto';
import { assertChanges } from '../../common/dto/operational-fields';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { DatabaseService } from '../../database/database.service';
import type { DatabaseExecutor } from '../../database/types/database.types';
import { isUniqueConstraint } from '../../database/unique-constraint';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import {
  CreateAttentionModuleDto,
  UpdateAttentionModuleDto,
} from './dto/attention-modules.dto';
import { AttentionModulesRepository } from './repositories/attention-modules.repository';

@Injectable()
export class AttentionModulesService {
  constructor(
    private readonly repository: AttentionModulesRepository,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  findAll(query: ActivePageQueryDto) {
    return this.repository.findAll(query);
  }

  async findById(id: string, db?: DatabaseExecutor) {
    const row = await this.repository.findById(id, db);
    if (!row) throw new NotFoundException('Módulo de atención no encontrado');
    return row;
  }

  create(dto: CreateAttentionModuleDto, actor: AuthenticatedUserModel) {
    return this.write(async (tx) => {
      const row = await this.repository.create(
        { ...dto, id: generateUuidV7() },
        tx,
      );
      await this.auditService.recordChange(
        actor,
        AuditAction.MODULE_CREATED,
        AuditEntityType.ATTENTION_MODULE,
        row.id,
        tx,
        { after: row },
      );
      return row;
    });
  }

  update(
    id: string,
    dto: UpdateAttentionModuleDto,
    actor: AuthenticatedUserModel,
  ) {
    assertChanges(dto);
    return this.write(async (tx) => {
      const before = await this.findById(id, tx);
      const after = await this.repository.update(id, dto, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.MODULE_UPDATED,
        AuditEntityType.ATTENTION_MODULE,
        id,
        tx,
        { before, after },
      );
      return after;
    });
  }

  private async write<T>(
    work: (tx: DatabaseExecutor) => Promise<T>,
  ): Promise<T> {
    try {
      return await this.databaseService.db.transaction(work);
    } catch (error) {
      if (isUniqueConstraint(error))
        throw new ConflictException(
          'Ya existe un módulo con ese nombre en el municipio',
        );
      throw error;
    }
  }
}
