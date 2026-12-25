import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@petepet/shared", "@petepet/types", "@petepet/config"],
};

export default nextConfig;
