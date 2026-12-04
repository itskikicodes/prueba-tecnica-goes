import type { NextConfig } from "next";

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
