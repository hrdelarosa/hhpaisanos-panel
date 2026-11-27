import type { PaginatedResponse } from '@hhpaisanos/shared';
import type { NewOperationRow, OperationRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListOperationsQueryDto } from '../dto/operations.dto';

export abstract class OperationsRepository {
  abstract findAll(
    query: ListOperationsQueryDto,
  ): Promise<PaginatedResponse<OperationRow>>;
  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<OperationRow | null>;
  abstract create(
    input: NewOperationRow,
    db: DatabaseExecutor,
  ): Promise<OperationRow>;
  abstract update(
    id: string,
    input: Partial<Omit<NewOperationRow, 'id'>>,
    db: DatabaseExecutor,
  ): Promise<OperationRow>;
  abstract hasRecordsOutsideDates(
    id: string,
    start: string,
    end: string,
    db: DatabaseExecutor,
  ): Promise<boolean>;
}
