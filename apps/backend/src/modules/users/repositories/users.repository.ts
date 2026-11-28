import type { PageResult } from '../../../common/types/page-result.type';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import type { ListUsersQueryDto } from '../dto/list-users-query.dto';
import type { UserModel, UserWithPasswordModel } from '../models/user.model';
import type { CreateUserInput, UpdateUserInput } from '../types/users.types';

export abstract class UsersRepository {
  abstract findAll(
    query: ListUsersQueryDto,
  ): Promise<PageResult<UserModel>>;

  abstract findById(
    id: string,
    db?: DatabaseExecutor,
  ): Promise<UserModel | null>;

  abstract findByUsername(username: string): Promise<UserModel | null>;

  abstract findByUsernameWithPassword(
    username: string,
  ): Promise<UserWithPasswordModel | null>;

  abstract findByIdWithPassword(
    id: string,
  ): Promise<UserWithPasswordModel | null>;

  abstract create(
    input: CreateUserInput,
    db?: DatabaseExecutor,
  ): Promise<UserModel>;

  abstract update(
    id: string,
    input: UpdateUserInput,
    db: DatabaseExecutor,
  ): Promise<UserModel>;

  abstract hasOtherActiveUser(
    id: string,
    db: DatabaseExecutor,
  ): Promise<boolean>;

  abstract revokeSessions(
    userId: string,
    actorId: string,
    reason: 'USER_DEACTIVATED' | 'PASSWORD_CHANGED',
    db: DatabaseExecutor,
  ): Promise<number>;
}
