import { existsSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Único .env del proyecto, en la raíz del repositorio. Next solo busca .env
// en web/, así que se carga aquí. En Docker no existe: NEXT_PUBLIC_API_URL
// llega como argumento de build.
const rootEnv = join(process.cwd(), "..", ".env");
if (existsSync(rootEnv)) {
  process.loadEnvFile(rootEnv);
}

const nextConfig: NextConfig = {
  // Solo la imagen Docker compila en modo "standalone" (server.js con lo
  // mínimo para ejecutar). En local se sigue usando `next start`, que no es
  // compatible con ese modo.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
