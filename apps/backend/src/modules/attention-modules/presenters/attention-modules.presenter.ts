import type { AttentionModuleResponse } from '@hhpaisanos/shared';
import type { AttentionModuleRow } from '../../../database/schema';

export function toAttentionModuleResponse(
  row: AttentionModuleRow,
): AttentionModuleResponse {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
