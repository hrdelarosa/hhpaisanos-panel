import type { PageResult } from '../../../common/types/page-result.type';
import type { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import type {
  AttentionModuleRow,
  NewAttentionModuleRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';

export abstract class AttentionModulesRepository {
  abstract findAll(
    query: ActivePageQueryDto,
  ): Promise<PageResult<AttentionModuleRow>>;

  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<AttentionModuleRow | null>;

  abstract create(
    input: NewAttentionModuleRow,
    db: DatabaseExecutor,
  ): Promise<AttentionModuleRow>;

  abstract update(
    id: string,
    input: Partial<Omit<NewAttentionModuleRow, 'id'>>,
    db: DatabaseExecutor,
  ): Promise<AttentionModuleRow>;
}
