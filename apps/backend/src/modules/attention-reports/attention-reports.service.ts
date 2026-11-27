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
import type { DatabaseExecutor } from '../../database/types/database.types';
import { isUniqueConstraint } from '../../database/unique-constraint';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/constants/audit-actions';
import { AuditEntityType } from '../audit/constants/audit-entity-types';
import type { AuthenticatedUserModel } from '../auth/models/authenticated-user.model';
import { ObserverAssignmentsService } from '../observer-assignments/observer-assignments.service';
import { OperationsService } from '../operations/operations.service';
import type {
  CreateAttentionReportDto,
  ListAttentionReportsQueryDto,
  UpdateAttentionReportDto,
} from './dto/attention-reports.dto';
import type { AttentionReportDetail } from './models/attention-report.model';
import { AttentionReportsRepository } from './repositories/attention-reports.repository';

@Injectable()
export class AttentionReportsService {
  constructor(
    private readonly repository: AttentionReportsRepository,
    private readonly databaseService: DatabaseService,
    private readonly auditService: AuditService,
    private readonly assignmentsService: ObserverAssignmentsService,
    private readonly operationsService: OperationsService,
  ) {}

  findAll(query: ListAttentionReportsQueryDto) {
    if (query.dateFrom && query.dateTo)
      assertDateRange(query.dateFrom, query.dateTo);
    return this.repository.findAll(query);
  }

  async findById(id: string, db?: DatabaseExecutor) {
    const row = await this.repository.findById(id, db);
    if (!row) throw new NotFoundException('Reporte de atención no encontrado');
    return row;
  }

  create(
    { details, ...input }: CreateAttentionReportDto,
    actor: AuthenticatedUserModel,
  ) {
    return this.write(async (tx) => {
      await this.validatePeriod(input.assignmentId, input.reportDate, tx);
      const normalized = await this.validateDetails(details, tx);
      const report = await this.repository.create(
        { ...input, id: generateUuidV7(), createdBy: actor.userId },
        tx,
      );
      await this.repository.replaceDetails(report.id, normalized, tx);
      const after = { ...report, details: normalized };
      await this.auditService.recordChange(
        actor,
        AuditAction.REPORT_CREATED,
        AuditEntityType.ATTENTION_REPORT,
        report.id,
        tx,
        { after },
      );
      return after;
    });
  }

  update(
    id: string,
    dto: UpdateAttentionReportDto,
    actor: AuthenticatedUserModel,
  ) {
    assertChanges(dto);
    return this.write(async (tx) => {
      const before = await this.findById(id, tx);
      const { details, ...changes } = dto;
      const assignmentId = changes.assignmentId ?? before.assignmentId;
      const reportDate = changes.reportDate ?? before.reportDate;
      if (assignmentId !== before.assignmentId) {
        await this.requireActiveOperation(before.assignmentId, tx);
      }
      await this.validatePeriod(assignmentId, reportDate, tx);

      let normalized = before.details;
      if (details !== undefined) {
        normalized = await this.validateDetails(details, tx, before.details);
        await this.repository.replaceDetails(id, normalized, tx);
      }
      const report = await this.repository.update(
        id,
        { ...changes, updatedBy: actor.userId },
        tx,
      );
      const after = { ...report, details: normalized };
      await this.auditService.recordChange(
        actor,
        AuditAction.REPORT_UPDATED,
        AuditEntityType.ATTENTION_REPORT,
        id,
        tx,
        { before: { ...before }, after },
      );
      return after;
    });
  }

  delete(id: string, actor: AuthenticatedUserModel) {
    return this.databaseService.db.transaction(async (tx) => {
      const before = await this.findById(id, tx);
      await this.requireActiveOperation(before.assignmentId, tx);
      await this.repository.delete(id, tx);
      await this.auditService.recordChange(
        actor,
        AuditAction.REPORT_DELETED,
        AuditEntityType.ATTENTION_REPORT,
        id,
        tx,
        { before: { ...before } },
      );
    });
  }

  private async requireActiveOperation(
    assignmentId: string,
    db: DatabaseExecutor,
  ) {
    const assignment = await this.assignmentsService.findById(assignmentId, db);
    const operation = await this.operationsService.findById(
      assignment.operationId,
      db,
    );
    if (operation.status !== 'active')
      throw new ConflictException('El operativo debe estar activo');
    return { assignment, operation };
  }

  private async validatePeriod(
    assignmentId: string,
    date: string,
    db: DatabaseExecutor,
  ) {
    const { assignment, operation } = await this.requireActiveOperation(
      assignmentId,
      db,
    );
    if (
      date < assignment.startDate ||
      date < operation.startDate ||
      date > (assignment.endDate ?? operation.endDate) ||
      date > operation.endDate
    ) {
      throw new BadRequestException(
        'La fecha del reporte debe estar dentro del periodo de la asignación',
      );
    }
  }

  private async validateDetails(
    details: CreateAttentionReportDto['details'],
    db: DatabaseExecutor,
    previous: AttentionReportDetail[] = [],
  ): Promise<AttentionReportDetail[]> {
    if (details.length === 0) return [];
    const concepts = await this.repository.findConcepts(
      details.map((detail) => detail.conceptId),
      db,
    );
    const byId = new Map(concepts.map((concept) => [concept.id, concept]));
    const previousIds = new Set(previous.map((detail) => detail.conceptId));
    return details.map(({ conceptId, quantity, description }) => {
      const concept = byId.get(conceptId);
      if (!concept)
        throw new BadRequestException(
          'El reporte incluye un concepto inexistente',
        );
      if (!concept.isActive && !previousIds.has(conceptId)) {
        throw new ConflictException('El reporte incluye un concepto inactivo');
      }
      if (concept.requiresDescription && !description) {
        throw new BadRequestException(
          `El concepto ${concept.code} requiere una descripción`,
        );
      }
      return { conceptId, quantity, description: description ?? null };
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
          'Ya hay un reporte para esta asignación y fecha',
        );
      throw error;
    }
  }
}
