import type {
  AttentionConceptsResponse,
  AttentionModulesResponse,
  AttentionReportsResponse,
  ObserversResponse,
  OperationsResponse,
} from "@hhpaisanos/shared";
import { apiRequest } from "@/lib/api/api-client";

export async function getDashboardOverview(signal?: AbortSignal) {
  const [operations, modules, observers, reports, concepts] = await Promise.all([
    apiRequest<OperationsResponse>("/operations?status=active&page=1&limit=5", { signal }),
    apiRequest<AttentionModulesResponse>("/attention-modules?isActive=true&page=1&limit=1", {
      signal,
    }),
    apiRequest<ObserversResponse>("/observers?isActive=true&page=1&limit=1", { signal }),
    apiRequest<AttentionReportsResponse>("/attention-reports?page=1&limit=5", { signal }),
    apiRequest<AttentionConceptsResponse>("/attention-concepts?page=1&limit=100", {
      signal,
    }),
  ]);

  return {
    activeOperations: operations.items,
    activeOperationCount: operations.meta.total,
    activeModuleCount: modules.meta.total,
    activeObserverCount: observers.meta.total,
    reports,
    conceptNames: new Map(concepts.items.map((concept) => [concept.id, concept.name])),
  };
}
