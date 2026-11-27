import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { ActivePageQueryDto } from '../../../common/dto/active-page-query.dto';
import { DatabaseService } from '../../../database/database.service';
import {
  attentionConcepts,
  type NewAttentionConceptRow,
} from '../../../database/schema';
import type { DatabaseExecutor } from '../../../database/types/database.types';
import { AttentionConceptsRepository } from './attention-concepts.repository';

@Injectable()
export class DrizzleAttentionConceptsRepository implements AttentionConceptsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll({ page, limit, isActive }: ActivePageQueryDto) {
    const db = this.databaseService.db;
    const where =
      isActive === undefined
        ? undefined
        : eq(attentionConcepts.isActive, isActive);
    const items = await db
      .select()
      .from(attentionConcepts)
      .where(where)
      .orderBy(
        attentionConcepts.displayOrder,
        attentionConcepts.code,
        attentionConcepts.id,
      )
      .limit(limit)
      .offset((page - 1) * limit);
    const total = await db.$count(attentionConcepts, where);
    return { items, total, page, limit };
  }

  async findById(id: string, db: DatabaseExecutor = this.databaseService.db) {
    const [row] = await db
      .select()
      .from(attentionConcepts)
      .where(eq(attentionConcepts.id, id))
      .limit(1);
    return row ?? null;
  }

  async create(input: NewAttentionConceptRow, db: DatabaseExecutor) {
    const [row] = await db.insert(attentionConcepts).values(input).returning();
    return row;
  }

  async update(
    id: string,
    input: Partial<Omit<NewAttentionConceptRow, 'id'>>,
    db: DatabaseExecutor,
  ) {
    const [row] = await db
      .update(attentionConcepts)
      .set(input)
      .where(eq(attentionConcepts.id, id))
      .returning();
    return row;
  }
}
