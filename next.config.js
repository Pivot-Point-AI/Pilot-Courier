/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Keep QA previews separate from an already running development server.
  distDir: process.env.PILOT_BUILD_DIR || '.next',
  images: {
    domains: ['ship.netparcel.com', 'api.pilotcourier.com'],
  },
  // The Support page was merged into Contact; keep old links and search results working.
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
