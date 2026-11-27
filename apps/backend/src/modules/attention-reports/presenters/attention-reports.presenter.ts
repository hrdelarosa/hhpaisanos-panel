import type { AttentionReportResponse } from '@hhpaisanos/shared';
import type { AttentionReportModel } from '../models/attention-report.model';

export function toAttentionReportResponse(
  row: AttentionReportModel,
): AttentionReportResponse {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
