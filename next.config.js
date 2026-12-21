/** @type {import('next').NextConfig} */

// Pragmatic CSP. 'unsafe-inline' on script/style is required because Next.js
// hydration, nextjs-toploader, and Tiptap (admin) all emit inline. Tightening
// to nonce-based CSP is a future hardening step.
const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "").host;
  } catch {
    return "*.supabase.co";
  }
})();

const CSP = [
  `default-src 'self'`,
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://vitals.vercel-insights.com`,
  `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
  `font-src 'self' data: https://fonts.gstatic.com`,
  `img-src 'self' data: blob: https://${supabaseHost} https://*.supabase.co`,
  `connect-src 'self' https://${supabaseHost} https://*.supabase.co https://va.vercel-scripts.com https://vitals.vercel-insights.com https://*.sentry.io https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io`,
  `frame-ancestors 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `object-src 'none'`,
  `upgrade-insecure-requests`,
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
];

const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Keep visited pages in the browser's router cache for 30s, so going back
    // and forth between admin pages is instant. Saves call router.refresh(),
    // which clears it.
    staleTimes: { dynamic: 30, static: 300 },
  },
  images: {
    // Images are served as they are: covers and figures from Supabase Storage's
    // CDN (already compressed WebP, cached for a year), the portrait from
    // public/. Vercel's resizer ran far from Mumbai and added ~1.2s to the
    // first request for each image size. Uploads are compressed in the
    // browser (lib/storage.ts).
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },
  // The GPRD micro-wind research moved from an article to a project, and the
  // filler project it replaces was retired. Keep old links working.
  async redirects() {
    return [
      { source: "/analysis/micro-wind-gujarat-two-years-wind-data", destination: "/projects/micro-wind-gujarat-two-years-wind-data", permanent: true },
      { source: "/projects/micro-wind-turbine-cost-benefit-2025", destination: "/projects/micro-wind-gujarat-two-years-wind-data", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

// Bundle analyzer: opt-in via `ANALYZE=true npm run build`. No-op otherwise,
// so the production build is unaffected. Output goes to .next/analyze/.
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

module.exports = withBundleAnalyzer(nextConfig);
