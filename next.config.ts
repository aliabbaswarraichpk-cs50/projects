import type { NextConfig } from "next";
const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  turbopack: {}, // 👈 fixes the Turbopack/webpack conflict
  allowedDevOrigins: [
    "172.20.10.6",
    "10.172.15.73",
    "*.ngrok-free.app",
  ],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://sgcwapdatown.vercel.app",
              "font-src 'self' data:",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://sgcwapdatown.vercel.app",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default withPWA(nextConfig);