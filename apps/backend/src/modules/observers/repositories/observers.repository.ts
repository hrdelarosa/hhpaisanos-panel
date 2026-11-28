import type { PageResult } from '../../../common/types/page-result.type';
import type { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import type { ObserverRow, NewObserverRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';

export abstract class ObserversRepository {
  abstract findAll(
    query: ActivePageQueryDto,
  ): Promise<PageResult<ObserverRow>>;

  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<ObserverRow | null>;

  abstract create(
    input: NewObserverRow,
    db: DatabaseExecutor,
  ): Promise<ObserverRow>;

  abstract update(
    id: string,
    input: Partial<Omit<NewObserverRow, 'id'>>,
    db: DatabaseExecutor,
  ): Promise<ObserverRow>;
}
