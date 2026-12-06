import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The design system page documents the tokens by reading these files.
  outputFileTracingIncludes: {
    "/design-system": ["./src/design-system/tokens/*.css"],
  },
  cacheComponents: true,
  partialPrefetching: true,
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
