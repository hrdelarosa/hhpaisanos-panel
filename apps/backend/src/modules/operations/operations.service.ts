import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  assertChanges,
  assertDateRange,
} from '../../common/dto/operational-fields';
import { generateUuidV7 } from '../../common/utils/generate-uuid-v7.util';
import { DatabaseService } from '../../database/database.service';
import type { DatabaseExecutor } from '../../database/types/database.types';
import { isUniqueConstraint } from '../../database/unique-constraint';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import type {
  CreateOperationDto,
  ListOperationsQueryDto,
  UpdateOperationDto,
} from './dto/operations.dto';
import { OperationsRepository } from './repositories/operations.repository';

@Injectable()
export class OperationsService {
  constructor(
    private readonly repository: OperationsRepository,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
  ) {}

  findAll(query: ListOperationsQueryDto) {
    return this.repository.findAll(query);
  }

  async findById(id: string, db?: DatabaseExecutor) {
    const row = await this.repository.findById(id, db);
    if (!row) throw new NotFoundException('Operativo no encontrado');
    return row;
  }

  create(dto: CreateOperationDto, actor: AuthenticatedUserModel) {
    assertDateRange(dto.startDate, dto.endDate);
    return this.write(async (tx) => {
      const row = await this.repository.create(
        { ...dto, id: generateUuidV7() },
        tx,
      );
      await this.auditService.recordChange(
        actor,
        AuditAction.OPERATION_CREATED,
        AuditEntityType.OPERATION,
        row.id,
        tx,
        { after: row },
      );
      return row;
    });
  }

  update(id: string, dto: UpdateOperationDto, actor: AuthenticatedUserModel) {
    assertChanges(dto);
    return this.write(async (tx) => {
      const before = await this.findById(id, tx);
      if (before.status === 'closed')
        throw new ConflictException('El operativo está cerrado');
      const startDate = dto.startDate ?? before.startDate;
      const endDate = dto.endDate ?? before.endDate;
      assertDateRange(startDate, endDate);
      if (
        (startDate !== before.startDate || endDate !== before.endDate) &&
        (await this.repository.hasRecordsOutsideDates(
          id,
          startDate,
          endDate,
          tx,
        ))
      ) {
        throw new ConflictException(
          'Hay asignaciones o reportes fuera del nuevo periodo',
        );
      }
      const after = await this.repository.update(id, dto, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.OPERATION_UPDATED,
        AuditEntityType.OPERATION,
        id,
        tx,
        { before, after },
      );
      return after;
    });
  }

  changeStatus(
    id: string,
    status: 'active' | 'closed',
    actor: AuthenticatedUserModel,
  ) {
    return this.databaseService.db.transaction(async (tx) => {
      const before = await this.findById(id, tx);
      if (before.status === status) return before;
      const allowedFrom = status === 'active' ? 'draft' : 'active';
      if (before.status !== allowedFrom)
        throw new ConflictException(
          'La transición del operativo no está permitida',
        );
      const after = await this.repository.update(id, { status }, tx);
      const action =
        status === 'active'
          ? AuditAction.OPERATION_OPENED
          : AuditAction.OPERATION_CLOSED;
      await this.auditService.recordChange(
        actor,
        action,
        AuditEntityType.OPERATION,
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
          'Ya existe un operativo con esta temporada y año',
        );
      throw error;
    }
  }
}
