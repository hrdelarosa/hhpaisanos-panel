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
