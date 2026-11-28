import type {
  AttentionConceptResponse,
  AttentionConceptsResponse,
  AttentionModuleResponse,
  AttentionModulesResponse,
  AttentionReportResponse,
  AttentionReportsResponse,
  ObserverAssignmentResponse,
  ObserverAssignmentsResponse,
  ObserverResponse,
  ObserversResponse,
  OperationResponse,
  OperationsResponse,
} from "@hhpaisanos/shared";
import { apiRequest } from "@/lib/api/api-client";

type Page = { page: number; limit: number };
const list = <T>(path: `/${string}`, params: Page) =>
  apiRequest<T>(`${path}?page=${params.page}&limit=${params.limit}` as `/${string}`);
const save = <T>(path: `/${string}`, input: Record<string, unknown>, id?: string) =>
  apiRequest<T>((id ? `${path}/${id}` : path) as `/${string}`, {
    method: id ? "PATCH" : "POST",
    body: input,
  });
export const listOperations = (p: Page) => list<OperationsResponse>("/operations", p);
export const saveOperation = (input: Record<string, unknown>, id?: string) =>
  save<OperationResponse>("/operations", input, id);
export const changeOperationStatus = (id: string, status: "open" | "close") =>
  apiRequest<OperationResponse>(`/operations/${id}/${status}`, { method: "PATCH" });
export const listAttentionModules = (p: Page) =>
  list<AttentionModulesResponse>("/attention-modules", p);
export const saveAttentionModule = (input: Record<string, unknown>, id?: string) =>
  save<AttentionModuleResponse>("/attention-modules", input, id);
export const listAttentionConcepts = (p: Page) =>
  list<AttentionConceptsResponse>("/attention-concepts", p);
export const saveAttentionConcept = (input: Record<string, unknown>, id?: string) =>
  save<AttentionConceptResponse>("/attention-concepts", input, id);
export const listObservers = (p: Page) => list<ObserversResponse>("/observers", p);
export const saveObserver = (input: Record<string, unknown>, id?: string) =>
  save<ObserverResponse>("/observers", input, id);
export const listAssignments = (p: Page) =>
  list<ObserverAssignmentsResponse>("/observer-assignments", p);
export const saveAssignment = (input: Record<string, unknown>, id?: string) =>
  save<ObserverAssignmentResponse>("/observer-assignments", input, id);
export const listReports = (p: Page) => list<AttentionReportsResponse>("/attention-reports", p);
export const saveReport = (input: Record<string, unknown>, id?: string) =>
  save<AttentionReportResponse>("/attention-reports", input, id);
export const deleteReport = (id: string) =>
  apiRequest<void>(`/attention-reports/${id}`, { method: "DELETE" });
