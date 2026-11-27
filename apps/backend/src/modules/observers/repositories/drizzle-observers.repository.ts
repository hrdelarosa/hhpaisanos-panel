import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import { DatabaseService } from '../../../database/database.service';
import { observers, type NewObserverRow } from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import { ObserversRepository } from './observers.repository';

@Injectable()
export class DrizzleObserversRepository implements ObserversRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll({ page, limit, isActive }: ActivePageQueryDto) {
    const db = this.databaseService.db;
    const where =
      isActive === undefined ? undefined : eq(observers.isActive, isActive);
    const items = await db
      .select()
      .from(observers)
      .where(where)
      .orderBy(
        observers.paternalLastName,
        observers.maternalLastName,
        observers.firstName,
        observers.id,
      )
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(observers, where);
    return { items, total, page, limit };
  }

  async findById(id: string, db: DatabaseExecutor = this.databaseService.db) {
    const [row] = await db
      .select()
      .from(observers)
      .where(eq(observers.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(input: NewObserverRow, db: DatabaseExecutor) {
    const [row] = await db.insert(observers).values(input).returning();
    return row;
  }

  async update(
    id: string,
    input: Partial<Omit<NewObserverRow, 'id'>>,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .update(observers)
      .set(input)
      .where(eq(observers.id, id))
      .returning();
    return row;
  }
}
