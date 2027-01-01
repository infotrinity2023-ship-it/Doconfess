import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  async redirects() {
    return [{ source: "/khel/khudai-king", destination: "/khel", permanent: false }];
  },
};

export default nextConfig;
