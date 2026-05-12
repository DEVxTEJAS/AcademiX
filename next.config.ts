import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["srm-academia-api", "@prisma/client"],
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
