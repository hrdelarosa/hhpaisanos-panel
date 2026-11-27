const baseUrl = (import.meta.env.VITE_API_URL?.trim() || "/api").replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`La API respondió con el código ${status}`);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(path: `/${string}`, options: RequestInit = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    credentials: "include",
    ...options,
  });

  if (!response.ok) throw new ApiError(response.status);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
