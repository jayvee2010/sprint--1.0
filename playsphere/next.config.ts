import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    turbo: {
      root: process.cwd(),
    }
  } as any
};

export default nextConfig;
