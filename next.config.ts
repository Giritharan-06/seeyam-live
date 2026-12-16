import type { NextConfig } from "next";
import path from "node:path";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    poweredByHeader: false,
    headers: require(path.join(__dirname, "./scripts/security-headers.cjs")),
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    webpack(config, { isServer }) {
      if (!isServer) {
        // sql.js includes a Node branch that the browser worker never executes.
        config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false };
      }
      return config;
    },
    // Prerender one page at a time within the small production database pool.
    experimental: { cpus: 1, staticGenerationMaxConcurrency: 1 },
    images: {
      remotePatterns: [
        { protocol: "https", hostname: "**" },
      ],
    },
  };
}
