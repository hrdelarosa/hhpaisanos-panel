import { afterEach, expect, it, vi } from "vite-plus/test";
import { ApiError, apiRequest } from "./api-client";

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
