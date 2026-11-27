import type { UserModel, UserWithPasswordModel } from '../models/user.model';
import type { CreateUserInput } from '../types/users.types';

export abstract class UsersRepository {
  abstract findById(id: string): Promise<UserModel | null>;

  abstract findByUsername(username: string): Promise<UserModel | null>;

  abstract findByUsernameWithPassword(
    username: string,
  ): Promise<UserWithPasswordModel | null>;

  abstract findByIdWithPassword(
    id: string,
  ): Promise<UserWithPasswordModel | null>;

  abstract create(input: CreateUserInput): Promise<UserModel>;
}
