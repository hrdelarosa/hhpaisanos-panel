export const operationSeasons = ['easter', 'summer', 'winter'] as const;
export const operationStatuses = ['draft', 'active', 'closed'] as const;
export type OperationSeason = (typeof operationSeasons)[number];
export type OperationStatus = (typeof operationStatuses)[number];

export interface OperationResponse {
  id: string;
  season: OperationSeason;
  year: number;
  startDate: string;
  endDate: string;
  status: OperationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttentionModuleResponse {
  id: string;
  name: string;
  municipality: string;
  location: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ObserverResponse {
  id: string;
  firstName: string;
  paternalLastName: string;
  maternalLastName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ObserverAssignmentResponse {
  id: string;
  observerId: string;
  operationId: string;
  moduleId: string;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}
