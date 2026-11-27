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
  CreateAttentionConceptDto,
  UpdateAttentionConceptDto,
} from './dto/attention-concepts.dto';
import { AttentionConceptsRepository } from './repositories/attention-concepts.repository';

@Injectable()
export class AttentionConceptsService {
  constructor(
    private readonly repository: AttentionConceptsRepository,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  findAll(query: ActivePageQueryDto) {
    return this.repository.findAll(query);
  }

  async findById(id: string, db?: DatabaseExecutor) {
    const row = await this.repository.findById(id, db);
    if (!row) throw new NotFoundException('Concepto de atención no encontrado');
    return row;
  }

  create(dto: CreateAttentionConceptDto, actor: AuthenticatedUserModel) {
    return this.write(async (tx) => {
      const row = await this.repository.create(
        { ...dto, id: generateUuidV7() },
        tx,
      );
      await this.auditService.recordChange(
        actor,
        AuditAction.CONCEPT_CREATED,
        AuditEntityType.ATTENTION_CONCEPT,
        row.id,
        tx,
        { after: row },
      );
      return row;
    });
  }

  update(
    id: string,
    dto: UpdateAttentionConceptDto,
    actor: AuthenticatedUserModel,
  ) {
    assertChanges(dto);
    return this.write(async (tx) => {
      const before = await this.findById(id, tx);
      const after = await this.repository.update(id, dto, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.CONCEPT_UPDATED,
        AuditEntityType.ATTENTION_CONCEPT,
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
        throw new ConflictException('Ya existe un concepto con ese código');
      throw error;
    }
  }
}
