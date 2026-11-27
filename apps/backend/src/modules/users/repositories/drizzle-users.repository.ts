import { Injectable } from '@nestjs/common';
import { and, eq, isNull, ne, or, sql } from 'drizzle-orm';
import { DatabaseService } from '../../../database/database.service';
import { sessions, users } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import { isUniqueConstraint } from '../../../database/unique-constraint';
import type { ListUsersQueryDto } from '../dto/list-users-query.dto';
import type { UserModel, UserWithPasswordModel } from '../models/user.model';
import type { CreateUserInput, UpdateUserInput } from '../types/users.types';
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

  async findAll({ page, limit, isActive, search }: ListUsersQueryDto) {
    const db = this.databaseService.db;
    const term = search?.toLowerCase();
    const where = and(
      isActive === undefined ? undefined : eq(users.isActive, isActive),
      term === undefined
        ? undefined
        : or(
            sql`instr(lower(${users.username}), ${term}) > 0`,
            sql`instr(lower(${users.fullName}), ${term}) > 0`,
          ),
    );
    const items = await db
      .select(userSelection)
      .from(users)
      .where(where)
      .orderBy(users.username, users.id)
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(users, where);
    return { items, total, page, limit };
  }

  async findById(
    id: string,
    db: DatabaseExecutor = this.databaseService.db,
  ): Promise<UserModel | null> {
    const [user] = await db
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

  async create(
    input: CreateUserInput,
    db: DatabaseExecutor = this.databaseService.db,
  ): Promise<UserModel> {
    const [user] = await db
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

  async update(
    id: string,
    input: UpdateUserInput,
    db: DatabaseExecutor,
  ): Promise<UserModel> {
    const { passwordHash, ...profile } = input;
    try {
      const [user] = await db
        .update(users)
        .set({ ...profile, password: passwordHash })
        .where(eq(users.id, id))
        .returning(userSelection);
      return user;
    } catch (error) {
      if (isUniqueConstraint(error)) throw new UsernameAlreadyExistsError();
      throw error;
    }
  }

  async hasOtherActiveUser(id: string, db: DatabaseExecutor): Promise<boolean> {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(and(ne(users.id, id), eq(users.isActive, true)))
      .limit(1);
    return user !== undefined;
  }

  async revokeSessions(
    userId: string,
    actorId: string,
    reason: 'USER_DEACTIVATED' | 'PASSWORD_CHANGED',
    db: DatabaseExecutor,
  ): Promise<number> {
    const revoked = await db
      .update(sessions)
      .set({ revokedAt: new Date(), revokedBy: actorId, revokedReason: reason })
      .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))
      .returning({ id: sessions.id });
    return revoked.length;
  }
}
