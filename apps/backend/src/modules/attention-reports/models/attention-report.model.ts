import type {
  AttentionReportDetailRow,
  AttentionReportRow,
} from '../../../database/schema';

export type AttentionReportDetail = Omit<AttentionReportDetailRow, 'reportId'>;

export interface AttentionReportModel extends AttentionReportRow {
  details: AttentionReportDetail[];
}
