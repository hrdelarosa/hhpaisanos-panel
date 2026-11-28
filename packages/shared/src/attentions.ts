export interface AttentionConceptResponse {
  id: string;
  code: string;
  name: string;
  description: string | null;
  displayOrder: number;
  requiresDescription: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export type AttentionConceptsResponse = import('./common').PaginatedResponse<AttentionConceptResponse>;
export type CreateAttentionConceptRequest = Pick<AttentionConceptResponse, 'code' | 'name' | 'displayOrder'> & Partial<Pick<AttentionConceptResponse, 'description' | 'requiresDescription' | 'isActive'>>;
export type UpdateAttentionConceptRequest = Partial<CreateAttentionConceptRequest>;

export interface AttentionReportDetailResponse {
  conceptId: string;
  quantity: number;
  description: string | null;
}

export interface AttentionReportResponse {
  id: string;
  assignmentId: string;
  reportDate: string;
  notes: string | null;
  details: AttentionReportDetailResponse[];
  createdBy: string;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}
export type AttentionReportsResponse = import('./common').PaginatedResponse<AttentionReportResponse>;
export type AttentionReportDetailRequest = AttentionReportDetailResponse;
export type CreateAttentionReportRequest = Pick<AttentionReportResponse, 'assignmentId' | 'reportDate' | 'details'> & Partial<Pick<AttentionReportResponse, 'notes'>>;
export type UpdateAttentionReportRequest = Partial<CreateAttentionReportRequest>;
