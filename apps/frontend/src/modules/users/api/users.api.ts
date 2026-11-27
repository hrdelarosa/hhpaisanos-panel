import type { PaginatedResponse, UserResponse } from "@hhpaisanos/shared";
import { apiRequest } from "@/lib/api/api-client";
import { queryString } from "@/lib/list-params";

export interface UserProfile {
  username: string;
  fullName: string;
}
export interface UsersFilters {
  page: number;
  limit: number;
  search?: string;
  isActive?: boolean;
}

export function listUsers(filters: UsersFilters, signal?: AbortSignal) {
  return apiRequest<PaginatedResponse<UserResponse>>(`/users?${queryString({ ...filters })}`, {
    signal,
  });
}

export function getUser(id: string, signal?: AbortSignal) {
  return apiRequest<UserResponse>(`/users/${encodeURIComponent(id)}`, { signal });
}

export function createUser(input: UserProfile & { password: string }) {
  return apiRequest<UserResponse>("/users", { method: "POST", body: input });
}

function patchUser(id: string, suffix: "" | "/status" | "/password", body: object) {
  return apiRequest<UserResponse>(`/users/${encodeURIComponent(id)}${suffix}`, {
    method: "PATCH",
    body,
  });
}

export function updateUser(id: string, input: UserProfile) {
  return patchUser(id, "", input);
}
export function changeUserStatus(id: string, isActive: boolean) {
  return patchUser(id, "/status", { isActive });
}
export function resetUserPassword(id: string, password: string) {
  return patchUser(id, "/password", { password });
}
