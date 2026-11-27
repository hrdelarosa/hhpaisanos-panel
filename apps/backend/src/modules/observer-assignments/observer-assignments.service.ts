import {
  BadRequestException,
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
import type { ObserverAssignmentRow } from '../../database/schema';
import type { DatabaseExecutor } from '../../database/types/database.types';
import { AttentionModulesService } from '../attention-modules/attention-modules.service';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import { ObserversService } from '../observers/observers.service';
import { OperationsService } from '../operations/operations.service';
import type {
  CreateObserverAssignmentDto,
  ListObserverAssignmentsQueryDto,
  UpdateObserverAssignmentDto,
} from './dto/observer-assignments.dto';
import {
  ObserverAssignmentsRepository,
  type AssignmentPeriod,
} from './repositories/observer-assignments.repository';

@Injectable()
export class ObserverAssignmentsService {
  constructor(
    private readonly repository: ObserverAssignmentsRepository,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
    private readonly operationsService: OperationsService,
    private readonly observersService: ObserversService,
    private readonly modulesService: AttentionModulesService,
  ) {}

  findAll(query: ListObserverAssignmentsQueryDto) {
    return this.repository.findAll(query);
  }

  async findById(id: string, db?: DatabaseExecutor) {
    const row = await this.repository.findById(id, db);
    if (!row) throw new NotFoundException('Asignación no encontrada');
    return row;
  }

  create(dto: CreateObserverAssignmentDto, actor: AuthenticatedUserModel) {
    return this.databaseService.db.transaction(async (tx) => {
      const input = { ...dto, endDate: dto.endDate ?? null };
      await this.validatePeriod(input, tx);
      const row = await this.repository.create(
        { ...input, id: generateUuidV7() },
        tx,
      );
      await this.auditService.recordChange(
        actor,
        AuditAction.ASSIGNMENT_CREATED,
        AuditEntityType.OBSERVER_ASSIGNMENT,
        row.id,
        tx,
        { after: row },
      );
      return row;
    });
  }

  update(
    id: string,
    dto: UpdateObserverAssignmentDto,
    actor: AuthenticatedUserModel,
  ) {
    assertChanges(dto);
    return this.databaseService.db.transaction(async (tx) => {
      const before = await this.findById(id, tx);
      const input: AssignmentPeriod = {
        observerId: dto.observerId ?? before.observerId,
        operationId: dto.operationId ?? before.operationId,
        moduleId: dto.moduleId ?? before.moduleId,
        startDate: dto.startDate ?? before.startDate,
        endDate: dto.endDate === undefined ? before.endDate : dto.endDate,
      };
      const endDate = await this.validatePeriod(input, tx, before);
      const scopeChanged =
        input.observerId !== before.observerId ||
        input.operationId !== before.operationId ||
        input.moduleId !== before.moduleId;
      if (scopeChanged && (await this.repository.hasReports(id, tx))) {
        throw new ConflictException(
          'Una asignación con reportes no puede cambiar de observador, operativo o módulo',
        );
      }
      if (
        await this.repository.hasReportsOutsideDates(
          id,
          input.startDate,
          endDate,
          tx,
        )
      ) {
        throw new ConflictException(
          'Hay reportes fuera del nuevo periodo de la asignación',
        );
      }
      const after = await this.repository.update(id, input, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.ASSIGNMENT_UPDATED,
        AuditEntityType.OBSERVER_ASSIGNMENT,
        id,
        tx,
        { before, after },
      );
      return after;
    });
  }

  private async validatePeriod(
    input: AssignmentPeriod,
    db: DatabaseExecutor,
    before?: ObserverAssignmentRow,
  ) {
    const operation = await this.operationsService.findById(
      input.operationId,
      db,
    );
    const previousOperation =
      before && before.operationId !== input.operationId
        ? await this.operationsService.findById(before.operationId, db)
        : operation;
    if (
      operation.status === 'closed' ||
      previousOperation.status === 'closed'
    ) {
      throw new ConflictException('El operativo está cerrado');
    }
    const endDate = input.endDate ?? operation.endDate;
    assertDateRange(input.startDate, endDate);
    if (input.startDate < operation.startDate || endDate > operation.endDate) {
      throw new BadRequestException(
        'Las fechas de la asignación deben estar dentro del operativo',
      );
    }
    if (before?.observerId !== input.observerId) {
      const observer = await this.observersService.findById(
        input.observerId,
        db,
      );
      if (!observer.isActive)
        throw new ConflictException('El observador está inactivo');
    }
    if (before?.moduleId !== input.moduleId) {
      const module = await this.modulesService.findById(input.moduleId, db);
      if (!module.isActive)
        throw new ConflictException('El módulo de atención está inactivo');
    }
    if (await this.repository.hasOverlap(input, db, before?.id)) {
      throw new ConflictException(
        'El observador ya tiene una asignación en ese módulo durante el periodo',
      );
    }
    return endDate;
  }
}
