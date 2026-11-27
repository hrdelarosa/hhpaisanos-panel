import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import { DatabaseService } from '../../../database/database.service';
import {
  attentionModules,
  type NewAttentionModuleRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import { AttentionModulesRepository } from './attention-modules.repository';

@Injectable()
export class DrizzleAttentionModulesRepository implements AttentionModulesRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll({ page, limit, isActive }: ActivePageQueryDto) {
    const db = this.databaseService.db;
    const where =
      isActive === undefined
        ? undefined
        : eq(attentionModules.isActive, isActive);
    const items = await db
      .select()
      .from(attentionModules)
      .where(where)
      .orderBy(
        attentionModules.municipality,
        attentionModules.name,
        attentionModules.id,
      )
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(attentionModules, where);
    return { items, total, page, limit };
  }

  async findById(id: string, db: DatabaseExecutor = this.databaseService.db) {
    const [row] = await db
      .select()
      .from(attentionModules)
      .where(eq(attentionModules.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(input: NewAttentionModuleRow, db: DatabaseExecutor) {
    const [row] = await db.insert(attentionModules).values(input).returning();
    return row;
  }

  async update(
    id: string,
    input: Partial<Omit<NewAttentionModuleRow, 'id'>>,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .update(attentionModules)
      .set(input)
      .where(eq(attentionModules.id, id))
      .returning();
    return row;
  }
}
