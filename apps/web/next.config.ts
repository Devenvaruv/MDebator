import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@mdebator/game-engine", "@mdebator/shared"]
};

export default nextConfig;
