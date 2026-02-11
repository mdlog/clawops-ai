import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@clawops/shared"],
  devIndicators: false,
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        "pino-pretty": false,
        "@react-native-async-storage/async-storage": false,
      };
    }
    config.externals.push("pino-pretty");
    return config;
  },
};

export default nextConfig;
