import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NUTRITRACK_E2E === "1" ? ".next-e2e" : ".next",
  devIndicators: false,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
