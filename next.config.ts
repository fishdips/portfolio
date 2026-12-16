import type { NextConfig } from "next";

// Security headers sent with every response.
// The Content-Security-Policy itself is set per request in src/proxy.ts,
// because it carries a fresh nonce each time.
const securityHeaders = [
  // Don't let other sites embed this page in an iframe (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Stop browsers from guessing file types (MIME sniffing).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only our origin, never full URLs, to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // This site never needs these browser features.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  // Always use HTTPS once a browser has visited the site (2 years).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Keep other sites' windows from keeping a handle on ours.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in an "X-Powered-By" header.
  poweredByHeader: false,
  // The contact form only sends a few KB of text: refuse anything bigger.
  experimental: {
    serverActions: { bodySizeLimit: "16kb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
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
