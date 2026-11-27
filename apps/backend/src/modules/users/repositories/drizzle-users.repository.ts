import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import { users } from '../../../database/schema';
import type { UserModel, UserWithPasswordModel } from '../models/user.model';
import type { CreateUserInput } from '../types/users.types';
import { UsersRepository } from './users.repository';
import { UsernameAlreadyExistsError } from '../users.errors';

const userSelection = {
  id: users.id,
  username: users.username,
  fullName: users.fullName,
  isActive: users.isActive,
  lastLoginAt: users.lastLoginAt,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

const userWithPasswordSelection = {
  ...userSelection,
  passwordHash: users.password,
};

@Injectable()
export class DrizzleUsersRepository implements UsersRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findById(id: string): Promise<UserModel | null> {
    const [user] = await this.databaseService.db
      .select(userSelection)
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user ?? null;
  }

  async findByUsername(username: string): Promise<UserModel | null> {
    const [user] = await this.databaseService.db
      .select(userSelection)
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    return user ?? null;
  }

  async findByUsernameWithPassword(
    username: string,
  ): Promise<UserWithPasswordModel | null> {
    const [user] = await this.databaseService.db
      .select(userWithPasswordSelection)
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    return user ?? null;
  }

  async findByIdWithPassword(
    id: string,
  ): Promise<UserWithPasswordModel | null> {
    const [user] = await this.databaseService.db
      .select(userWithPasswordSelection)
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user ?? null;
  }

  async create(input: CreateUserInput): Promise<UserModel> {
    const [user] = await this.databaseService.db
      .insert(users)
      .values({
        id: input.id,
        username: input.username,
        fullName: input.fullName,
        password: input.passwordHash,
        isActive: input.isActive,
      })
      .onConflictDoNothing({
        target: users.username,
      })
      .returning(userSelection);

    if (!user) throw new UsernameAlreadyExistsError();

    return user;
  }
}
