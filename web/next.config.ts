
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
  return [
    {
      source: "/api/backend/health",
      destination: "http://localhost:4000/health",
    },
    {
      source: "/api/backend/:path*",
      destination: "http://localhost:4000/api/:path*",
    },
  ];
},
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
