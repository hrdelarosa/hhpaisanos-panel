import type { ObserverResponse } from '@hhpaisanos/shared';
import type { ObserverRow } from '../../../database/schema';

export function toObserverResponse(row: ObserverRow): ObserverResponse {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
