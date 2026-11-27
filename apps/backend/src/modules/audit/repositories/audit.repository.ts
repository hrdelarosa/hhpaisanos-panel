import type { NewAuditLogRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';

export abstract class AuditRepository {
  abstract append(
    input: NewAuditLogRow,
    executor?: DatabaseExecutor,
  ): Promise<void>;
}
