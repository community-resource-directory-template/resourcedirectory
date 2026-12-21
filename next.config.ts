import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  fallbacks: {
    document: "/offline",
  },
  workboxOptions: {
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1\/Resources.*/i,
        handler: "NetworkFirst",
        method: "GET",
        options: {
          cacheName: "supabase-directory-api",
          expiration: {
            maxEntries: 32,
            maxAgeSeconds: 60 * 5,
          },
          networkTimeoutSeconds: 10,
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /^https:\/\/.*\.supabase\.co\/rest\/v1\/.*/i,
        handler: "NetworkFirst",
        method: "GET",
        options: {
          cacheName: "supabase-rest-api",
          expiration: {
            maxEntries: 64,
            maxAgeSeconds: 60 * 60 * 24 * 7,
          },
          networkTimeoutSeconds: 10,
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "google-fonts-stylesheets",
        },
      },
      {
        urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
        handler: "CacheFirst",
        options: {
          cacheName: "google-fonts-webfonts",
          expiration: {
            maxEntries: 20,
            maxAgeSeconds: 60 * 60 * 24 * 365,
          },
        },
      },
    ],
  },
});

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Serve the unified app shell (app/page.tsx) for tabbed routes. The URL bar
  // keeps the original path, so direct visits to /about and /portal open with
  // the correct tab active (see lib/navTabRoutes.ts).
  async rewrites() {
    return [
      { source: '/about', destination: '/' },
      { source: '/portal', destination: '/' },
    ];
  },
  async redirects() {
    return [
      {
        source: '/about-this-information',
        destination: '/disclosures',
        permanent: true,
      },
    ];
  },
};

export default withPWA(nextConfig);
