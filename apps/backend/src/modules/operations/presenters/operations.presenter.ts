import type { OperationResponse } from '@hhpaisanos/shared';
import type { OperationRow } from '../../../database/schema';

export function toOperationResponse(row: OperationRow): OperationResponse {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
