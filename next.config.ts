import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

function buildContentSecurityPolicy(isDev: boolean): string {
  return [
    "default-src 'self'",
    isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'"
      : "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images-assets.nasa.gov https://apod.nasa.gov https://assets.science.nasa.gov https://esahubble.org https://cdn.eso.org https://*.digitaloceanspaces.com https://*.thespacedevs.com https://img.youtube.com",
    "media-src 'self' blob:",
    "font-src 'self' data:",
    "connect-src 'self' blob: https://*.supabase.co wss://*.supabase.co https://assets.science.nasa.gov https://www.gstatic.com",
    "worker-src 'self' blob:",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

export default function createNextConfig(phase: string): NextConfig {
  const isDevServer = phase === PHASE_DEVELOPMENT_SERVER;
  const isDev = isDevServer || process.env.NODE_ENV !== "production";

  return {
    distDir: isDevServer ? ".next-dev" : ".next",
    cacheComponents: true,
    partialPrefetching: true,
    experimental: {
      turbopackFileSystemCacheForDev: false,
    },
    images: {
      formats: ["image/avif", "image/webp"],
      remotePatterns: [
        {
          protocol: "https",
          hostname: "images-assets.nasa.gov",
          pathname: "/image/**",
        },
        {
          protocol: "https",
          hostname: "apod.nasa.gov",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "assets.science.nasa.gov",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "esahubble.org",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "cdn.eso.org",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "**.digitaloceanspaces.com",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "**.thespacedevs.com",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "img.youtube.com",
          pathname: "/vi/**",
        },
      ],
    },
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: [
            {
              key: "Content-Security-Policy",
              value: buildContentSecurityPolicy(isDev),
            },
            {
              key: "X-Content-Type-Options",
              value: "nosniff",
            },
            {
              key: "Referrer-Policy",
              value: "strict-origin-when-cross-origin",
            },
            {
              key: "X-Frame-Options",
              value: "SAMEORIGIN",
            },
            {
              key: "Permissions-Policy",
              value: "camera=(), microphone=(), geolocation=()",
            },
          ],
        },
      ];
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
}
