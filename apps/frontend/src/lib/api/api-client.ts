import { dispatchUnauthorized, getSessionGeneration } from "./auth-session-events";

const baseUrl = (import.meta.env.VITE_API_URL?.trim() || "/api").replace(/\/+$/, "");

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  trackSession?: boolean;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message = `La API respondió con el código ${status}`) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: `/${string}`,
  { body, trackSession = true, ...options }: ApiOptions = {},
) {
  const generation = getSessionGeneration();
  const headers = new Headers(options.headers);
  if (body !== undefined) headers.set("Content-Type", "application/json");

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    credentials: "include",
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...(body !== undefined || options.headers ? { headers } : {}),
  });

  if (!response.ok) {
    if (response.status === 401 && trackSession) dispatchUnauthorized(generation);
    const error: { message?: unknown } | null = await response.json().catch(() => null);
    const message = error?.message;
    throw new ApiError(
      response.status,
      Array.isArray(message)
        ? message.filter((part) => typeof part === "string").join(", ")
        : typeof message === "string"
          ? message
          : undefined,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
