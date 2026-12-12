import type { NextConfig } from "next";

// PostHog goes through our own domain (/ingest), so ad blockers (Brave, uBlock) don't block it.
// The main host also serves /static. Not the -assets host: Railway → Cloudflare-fronted
// eu-assets.i.posthog.com fails with Cloudflare Error 1000 (403).
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

// Uploaded images (R2's public URL) that next/image may resize; unset → none are optimized
const filesUrl = process.env.NEXT_PUBLIC_FILES_URL;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: filesUrl ? [new URL(`${filesUrl.replace(/\/$/, "")}/**`)] : [],
  },
  // Lets the dev server serve pages opened through a cloudflared tunnel.
  allowedDevOrigins: ["*.trycloudflare.com"],
  transpilePackages: [
    "@repo/api-client",
    "@repo/contract",
    "@repo/db-schema",
    "@repo/i18n",
    "@repo/ui",
    "@repo/ui-web",
  ],
  // PostHog's API paths end in a slash; don't redirect them
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [{ source: "/ingest/:path*", destination: `${posthogHost}/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
