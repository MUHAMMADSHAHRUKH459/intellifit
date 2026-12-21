import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Pages here read the signed-in user on every request, so we keep classic dynamic rendering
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
