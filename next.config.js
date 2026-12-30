// ── Security headers ────────────────────────────────────────────────────────
// Enforced: clickjacking, MIME sniffing, referrer leakage, HSTS, powerful-feature lockdown.
// The Content-Security-Policy is ENFORCED. It was run report-only first and swept page by page (home, quote,
// results, booking incl. the Stripe payment step, login, contact, track) until it showed no violations.
// If a new third-party script/frame/API is added, add its origin below or the browser will block it.
// script-src still allows 'unsafe-inline' because Next.js inlines its bootstrap scripts (nonces would force every
// page to render dynamically).
let apiOrigin = 'https://api.pilotcourier.com';
try { apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL || apiOrigin).origin; } catch { /* keep default */ }
const isDev = process.env.NODE_ENV !== 'production';

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://js.stripe.com https://*.js.stripe.com https://www.paypal.com https://www.sandbox.paypal.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} https://api.stripe.com https://*.stripe.com https://www.paypal.com https://www.sandbox.paypal.com https://api-m.paypal.com`,
  'frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://www.paypal.com https://www.sandbox.paypal.com',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com" "https://www.paypal.com")' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  { key: 'Content-Security-Policy', value: csp },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // Keep QA previews separate from an already running development server.
  distDir: process.env.PILOT_BUILD_DIR || '.next',
  images: {
    // AVIF first (smaller), WebP for browsers without it
    formats: ['image/avif', 'image/webp'],
    // Keep compressed copies for a week (the default is 60 seconds, which made the server redo them constantly)
    minimumCacheTTL: 604800,
    domains: ['ship.netparcel.com', 'api.pilotcourier.com'],
  },
  // The Support page was merged into Contact; keep old links and search results working.
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Versioned file names, so browsers can keep them (see src/lib/hero-image.ts)
      { source: '/images/hero/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // Signed-in areas are client-rendered layouts that cannot export page metadata, so keep them out of
      // search results with a header. (They are also disallowed in robots.txt.)
      { source: '/account/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  async redirects() {
    return [{ source: '/support', destination: '/contact', permanent: true }];
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'https://pilot-courier-ackend.vercel.app/api',
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
    NEXT_PUBLIC_PAYPAL_CLIENT_ID: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '',
  },
};

module.exports = nextConfig;
