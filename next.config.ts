import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  partialPrefetching: false,
  // Dev-only: the sandbox preview gateway and 127.0.0.1 access hit the dev
  // server from non-localhost origins; without this, Next 16 blocks the HMR
  // channel and client-side navigation from those origins.
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.space-z.ai"],
  images: {
    localPatterns: [
      {
        pathname: "/api/media/file/**",
      },
    ],
    remotePatterns: [
      // Cloudflare R2 public bucket (filled in once S3/R2 credentials are set)
      ...(process.env.NEXT_PUBLIC_R2_PUBLIC_URL
        ? [new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL)]
        : []),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      ".cjs": [".cts", ".cjs"],
      ".js": [".ts", ".tsx", ".js", ".jsx"],
      ".mjs": [".mts", ".mjs"],
    };

    return webpackConfig;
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

export default withPayload(nextConfig, { devBundleServerPackages: false });
