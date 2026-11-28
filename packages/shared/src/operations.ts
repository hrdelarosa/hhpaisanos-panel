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

export type OperationsResponse = import('./common').PaginatedResponse<OperationResponse>;
export type CreateOperationRequest = Pick<OperationResponse, 'season' | 'year' | 'startDate' | 'endDate'>;
export type UpdateOperationRequest = Partial<CreateOperationRequest>;

export interface AttentionModuleResponse {
  id: string;
  name: string;
  municipality: string;
  location: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export type AttentionModulesResponse = import('./common').PaginatedResponse<AttentionModuleResponse>;
export type CreateAttentionModuleRequest = Pick<AttentionModuleResponse, 'name' | 'municipality'> & Partial<Pick<AttentionModuleResponse, 'location' | 'isActive'>>;
export type UpdateAttentionModuleRequest = Partial<CreateAttentionModuleRequest>;

export interface ObserverResponse {
  id: string;
  firstName: string;
  paternalLastName: string;
  maternalLastName: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export type ObserversResponse = import('./common').PaginatedResponse<ObserverResponse>;
export type CreateObserverRequest = Pick<ObserverResponse, 'firstName' | 'paternalLastName'> & Partial<Pick<ObserverResponse, 'maternalLastName' | 'isActive'>>;
export type UpdateObserverRequest = Partial<CreateObserverRequest>;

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
export type ObserverAssignmentsResponse = import('./common').PaginatedResponse<ObserverAssignmentResponse>;
export type CreateObserverAssignmentRequest = Pick<ObserverAssignmentResponse, 'observerId' | 'operationId' | 'moduleId' | 'startDate'> & Partial<Pick<ObserverAssignmentResponse, 'endDate'>>;
export type UpdateObserverAssignmentRequest = Partial<CreateObserverAssignmentRequest>;
