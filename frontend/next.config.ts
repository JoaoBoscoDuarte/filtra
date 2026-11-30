import type { NextConfig } from "next";

const API = process.env.FILTRA_API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // uploads de PNG de até 20 MB passam pelo proxy /api (o padrão do Next é 10 MB)
    proxyClientMaxBodySize: "25mb",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // as antigas telas /app/* agora são o editor em /
    return [{ source: "/app/:path*", destination: "/", permanent: false }];
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API}/api/:path*` }];
  },
};

export default nextConfig;
