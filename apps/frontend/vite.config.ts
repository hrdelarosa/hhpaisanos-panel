import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite-plus";

const directory = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const { API_PROXY_TARGET } = loadEnv(mode, directory, "API_PROXY_TARGET");

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        "@hhpaisanos/shared": fileURLToPath(
          new URL("../../packages/shared/src/index.ts", import.meta.url),
        ),
      },
    },
    server: {
      host: "localhost",
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": API_PROXY_TARGET || "http://localhost:3000",
      },
    },
  };
});
