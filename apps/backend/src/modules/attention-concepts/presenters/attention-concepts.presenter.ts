import type { AttentionConceptResponse } from '@hhpaisanos/shared';
import type { AttentionConceptRow } from '../../../database/schema';

export function toAttentionConceptResponse(
  row: AttentionConceptRow,
): AttentionConceptResponse {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
