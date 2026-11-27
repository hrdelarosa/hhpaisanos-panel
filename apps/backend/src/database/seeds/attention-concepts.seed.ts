import { v7 as uuidv7 } from 'uuid';
import type { Database } from '../database.types';
import { attentionConcepts } from '../schema';

import { attentionConceptsData } from './data/attention-concepts.data';

export async function seedAttentionConcepts(db: Database): Promise<void> {
  await db
    .insert(attentionConcepts)
    .values(
      attentionConceptsData.map((concept) => ({
        id: uuidv7(),
        ...concept,
        isActive: true,
      })),
    )
    .onConflictDoNothing({
      target: attentionConcepts.code,
    });
}
