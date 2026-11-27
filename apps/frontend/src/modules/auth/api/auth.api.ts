import { ApiError, apiRequest } from "@/lib/api/api-client";
import type { SessionResponse } from "@hhpaisanos/shared";
import type { AuthenticatedUser, LoginInput, LoginResult } from "../types/auth.types";

export function login({ input }: { input: LoginInput }): Promise<LoginResult> {
  return apiRequest<LoginResult>("/auth/login", {
    method: "POST",
    body: input,
    trackSession: false,
  });
}

export async function logout(all = false): Promise<void> {
  try {
    await apiRequest<void>(all ? "/auth/logout-all" : "/auth/logout", {
      method: "POST",
      trackSession: false,
    });
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
  }
}

export async function getCurrentUser({
  signal,
}: {
  signal?: AbortSignal;
}): Promise<AuthenticatedUser | null> {
  try {
    return await apiRequest<AuthenticatedUser>("/auth/me", { signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function changePassword(input: { currentPassword: string; newPassword: string }) {
  return apiRequest<void>("/auth/change-password", { method: "POST", body: input });
}

export function getSessions(signal?: AbortSignal) {
  return apiRequest<SessionResponse[]>("/sessions", { signal });
}

export function revokeSession(id: string) {
  return apiRequest<void>(`/sessions/${encodeURIComponent(id)}`, { method: "DELETE" });
}
