import type { NextConfig } from "next";

// Fully static: Round 1 has no server code. `cacheComponents` and `partialPrefetching`
// are not supported with `output: "export"`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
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
