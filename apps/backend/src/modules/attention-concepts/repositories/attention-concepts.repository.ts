import type { PageResult } from '../../../common/types/page-result.type';
import type { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import type {
  AttentionConceptRow,
  NewAttentionConceptRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';

export abstract class AttentionConceptsRepository {
  abstract findAll(
    query: ActivePageQueryDto,
  ): Promise<PageResult<AttentionConceptRow>>;

  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<AttentionConceptRow | null>;

  abstract create(
    input: NewAttentionConceptRow,
    db: DatabaseExecutor,
  ): Promise<AttentionConceptRow>;

  abstract update(
    id: string,
    input: Partial<Omit<NewAttentionConceptRow, 'id'>>,
    db: DatabaseExecutor,
  ): Promise<AttentionConceptRow>;
}
