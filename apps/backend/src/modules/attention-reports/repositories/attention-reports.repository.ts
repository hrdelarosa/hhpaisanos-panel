import type { PageResult } from '../../../common/types/page-result.type';
import type {
  AttentionConceptRow,
  AttentionReportRow,
  NewAttentionReportRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListAttentionReportsQueryDto } from '../dto/attention-reports.dto';
import type {
  AttentionReportDetail,
  AttentionReportModel,
} from '../models/attention-report.model';

export abstract class AttentionReportsRepository {
  abstract findAll(
    query: ListAttentionReportsQueryDto,
  ): Promise<PageResult<AttentionReportModel>>;
  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<AttentionReportModel | null>;
  abstract findConcepts(
    ids: string[],
    db: DatabaseExecutor,
  ): Promise<AttentionConceptRow[]>;
  abstract create(
    input: NewAttentionReportRow,
    db: DatabaseExecutor,
  ): Promise<AttentionReportRow>;
  abstract update(
    id: string,
    input: Partial<Omit<NewAttentionReportRow, 'id'>>,
    db: DatabaseExecutor,
  ): Promise<AttentionReportRow>;
  abstract replaceDetails(
    id: string,
    details: AttentionReportDetail[],
    db: DatabaseExecutor,
  ): Promise<void>;
  abstract delete(id: string, db: DatabaseExecutor): Promise<void>;
}
