import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The design system page documents the tokens by reading these files.
  outputFileTracingIncludes: {
    "/admin/design-system": ["./src/design-system/tokens/*.css"],
  },
  // The design system used to live at the top level.
  redirects: async () => [
    { source: "/design-system", destination: "/admin/design-system", permanent: false },
    {
      source: "/design-system/:path*",
      destination: "/admin/design-system/:path*",
      permanent: false,
    },
  ],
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
