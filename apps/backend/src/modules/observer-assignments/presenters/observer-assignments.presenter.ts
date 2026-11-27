import type { ObserverAssignmentResponse } from '@hhpaisanos/shared';
import type { ObserverAssignmentRow } from '../../../database/schema';

export function toObserverAssignmentResponse(
  row: ObserverAssignmentRow,
): ObserverAssignmentResponse {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
