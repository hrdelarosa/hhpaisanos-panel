import type { AuditLogRow, NewAuditLogRow } from '../../../database/schema';
import type { AuditActorResponse } from '@hhpaisanos/shared';
import type { PageResult } from '../../../common/types/page-result.type';

export type AuditLogWithActor = AuditLogRow & { actor: AuditActorResponse | null };
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListAuditQueryDto } from '../dto/list-audit-query.dto';

export abstract class AuditRepository {
  abstract findAll(
    query: ListAuditQueryDto,
  ): Promise<PageResult<AuditLogWithActor>>;

  abstract findById(id: string): Promise<AuditLogWithActor | null>;

  abstract append(
    input: NewAuditLogRow,
    executor?: DatabaseExecutor,
  ): Promise<void>;
}
