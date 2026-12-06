import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // ERPNext file attachments (Frappe Cloud) and the production domain
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "127.0.0.1",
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

// import type { NextConfig } from "next";
// import path from "path";

// const nextConfig: NextConfig = {
//   // Fixes the "package-lock.json outside the Git repository" warning
//   turbopack: {
//     root: path.resolve(__dirname),
//   },
//   images: {
//     // ERPNext file attachments (Frappe Cloud) and the production domain
//     unoptimized: true,
//     remotePatterns: [
//       { protocol: "https", hostname: "**.frappe.cloud" },
//       { protocol: "https", hostname: "veipex.com" },
//       { protocol: "https", hostname: "**.veipex.com" },
//     ],
//   },
// };

// export default nextConfig;
