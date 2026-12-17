import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App 100% autenticado e por usuário: renderização dinâmica (sem Cache Components).
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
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
