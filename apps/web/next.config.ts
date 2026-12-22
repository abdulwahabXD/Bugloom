import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@bugloom/ui",
    "@bugloom/event-schema",
    "@bugloom/privacy",
    "@bugloom/shared",
    "@bugloom/capture-sdk",
    "@bugloom/replay-engine",
  ],
};

export default nextConfig;
