import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async rewrites() {
    const backend = process.env.NEXT_PUBLIC_API_ORIGIN;

    return [
      {
        source: "/api/:path*",
        destination: `${backend}/api/:path*`,
      },
      {
        source: "/sanctum/:path*",
        destination: `${backend}/sanctum/:path*`,
      },
    ];
  },

};

export default nextConfig;
