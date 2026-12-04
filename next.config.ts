import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Disable static optimization for dynamic pages
    staleTimes: {
      dynamic: 0,
      static: 0,
    },
  },
};

export default nextConfig;
