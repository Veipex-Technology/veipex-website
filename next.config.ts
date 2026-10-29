import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // ERPNext file attachments (Frappe Cloud) and the production domain
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "test.localhost",
        port: "8000",
        pathname: "/files/**",
      },
      { protocol: "https", hostname: "**.frappe.cloud" },
      { protocol: "https", hostname: "veipex.com" },
      { protocol: "https", hostname: "**.veipex.com" },
    ],
  },
};

export default nextConfig;
