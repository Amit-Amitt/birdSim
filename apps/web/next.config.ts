import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@birdsim/ui", "@birdsim/db", "@birdsim/types"],
};

export default nextConfig;
//
