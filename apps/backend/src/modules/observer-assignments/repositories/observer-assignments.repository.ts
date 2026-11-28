import type { PageResult } from '../../../common/types/page-result.type';
import type {
  NewObserverAssignmentRow,
  ObserverAssignmentRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListObserverAssignmentsQueryDto } from '../dto/observer-assignments.dto';

export type AssignmentPeriod = Pick<
  ObserverAssignmentRow,
  'observerId' | 'operationId' | 'moduleId' | 'startDate' | 'endDate'
>;

export abstract class ObserverAssignmentsRepository {
  abstract findAll(
    query: ListObserverAssignmentsQueryDto,
  ): Promise<PageResult<ObserverAssignmentRow>>;
  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<ObserverAssignmentRow | null>;
  abstract create(
    input: NewObserverAssignmentRow,
    db: DatabaseExecutor,
  ): Promise<ObserverAssignmentRow>;
  abstract update(
    id: string,
    input: AssignmentPeriod,
    db: DatabaseExecutor,
  ): Promise<ObserverAssignmentRow>;
  abstract hasOverlap(
    input: AssignmentPeriod,
    db: DatabaseExecutor,
    excludeId?: string,
  ): Promise<boolean>;
  abstract hasReports(id: string, db: DatabaseExecutor): Promise<boolean>;
  abstract hasReportsOutsideDates(
    id: string,
    start: string,
    end: string,
    db: DatabaseExecutor,
  ): Promise<boolean>;
}
