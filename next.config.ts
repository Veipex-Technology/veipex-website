import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // ERPNext file attachments (Frappe Cloud) and the production domain
    remotePatterns: [
      {
        protocol: "http",
        hostname: "v16.localhost",
        port: "8001",
        pathname: "/files/**",
      },
      { protocol: "https", hostname: "**.frappe.cloud" },
      { protocol: "https", hostname: "veipex.com" },
      { protocol: "https", hostname: "**.veipex.com" },
    ],
  },
};

export default nextConfig;
