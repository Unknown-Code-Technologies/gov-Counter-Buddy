import os from "node:os";
import type { NextConfig } from "next";

function collectAllowedDevOrigins(): string[] {
  const hosts = new Set<string>([
    "127.0.0.1",
    "0.0.0.0",
    "**.ngrok-free.app",
    "**.ngrok.app",
    "**.ngrok.io",
    "**.trycloudflare.com",
    "**.loca.lt",
  ]);

  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family === "IPv4" && entry.address) {
        hosts.add(entry.address);
      }
    }
  }

  const extra = process.env.ALLOWED_DEV_ORIGINS || "";
  for (const item of extra.split(",")) {
    const trimmed = item.trim();
    if (trimmed) hosts.add(trimmed);
  }

  return Array.from(hosts);
}

const BACKEND_INTERNAL_URL = (
  process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: collectAllowedDevOrigins(),
  experimental: {
    proxyTimeout: 120_000,
    proxyClientMaxBodySize: "50mb",
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_INTERNAL_URL}/api/:path*`,
      },
    ];
  },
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
