import type { PaginatedResponse } from '@hhpaisanos/shared';
import type { AuditLogRow, NewAuditLogRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListAuditQueryDto } from '../dto/list-audit-query.dto';

export abstract class AuditRepository {
  abstract findAll(
    query: ListAuditQueryDto,
  ): Promise<PaginatedResponse<AuditLogRow>>;

  abstract findById(id: string): Promise<AuditLogRow | null>;

  abstract append(
    input: NewAuditLogRow,
    executor?: DatabaseExecutor,
  ): Promise<void>;
}
