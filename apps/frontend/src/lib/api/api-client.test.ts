import { afterEach, expect, it, vi } from "vite-plus/test";
import { ApiError, apiRequest } from "./api-client";
import {
  advanceSessionGeneration,
  getSessionGeneration,
  UNAUTHORIZED_EVENT,
} from "./auth-session-events";

afterEach(() => vi.unstubAllGlobals());

it("envía la cookie de sesión y devuelve la respuesta JSON", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ status: "ok" }));
  vi.stubGlobal("fetch", fetch);

  await expect(apiRequest("/health")).resolves.toEqual({ status: "ok" });
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/health$/), {
    credentials: "include",
  });
});

it("acepta respuestas sin contenido y conserva el código de error", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }));
  vi.stubGlobal("fetch", fetch);

  await expect(apiRequest<void>("/auth/logout", { method: "POST" })).resolves.toBeUndefined();
  const request = apiRequest("/auth/me");
  await expect(request).rejects.toBeInstanceOf(ApiError);
  await expect(request).rejects.toHaveProperty("status", 401);
});

it("envía JSON y deja que el formulario maneje un inicio de sesión rechazado", async () => {
  const events = new EventTarget();
  const unauthorized = vi.fn();
  events.addEventListener(UNAUTHORIZED_EVENT, unauthorized);
  vi.stubGlobal("window", events);
  const fetch = vi
    .fn()
    .mockResolvedValue(
      Response.json({ message: "Usuario o contraseña incorrectos" }, { status: 401 }),
    );
  vi.stubGlobal("fetch", fetch);
  const body = { username: "primer.usuario", password: "clave-de-prueba" };

  await expect(
    apiRequest("/auth/login", { method: "POST", body, trackSession: false }),
  ).rejects.toThrow("Usuario o contraseña incorrectos");
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/auth\/login$/), {
    method: "POST",
    body: JSON.stringify(body),
    credentials: "include",
    headers: new Headers({ "Content-Type": "application/json" }),
  });
  expect(unauthorized).not.toHaveBeenCalled();
});

it("identifica a qué sesión pertenecía una solicitud rechazada", async () => {
  const events = new EventTarget();
  const unauthorized = vi.fn<(event: Event) => void>();
  events.addEventListener(UNAUTHORIZED_EVENT, unauthorized);
  vi.stubGlobal("window", events);
  let resolveResponse!: (response: Response) => void;
  const pending = new Promise<Response>((resolve) => {
    resolveResponse = resolve;
  });
  vi.stubGlobal("fetch", vi.fn().mockReturnValue(pending));
  const generation = getSessionGeneration();
  const request = apiRequest("/users");
  advanceSessionGeneration();
  resolveResponse(new Response(null, { status: 401 }));

  await expect(request).rejects.toHaveProperty("status", 401);
  const [event] = unauthorized.mock.calls[0];
  expect((event as CustomEvent<number>).detail).toBe(generation);
});
