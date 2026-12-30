import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Only pages that are indexable and worth landing on. /privacy and /terms are `noindex`, so they are
// left out (a sitemap URL that says noindex sends search engines a contradiction). No `lastModified`:
// stamping every URL with "now" teaches crawlers to ignore the field, so it is omitted until a real
// per-page date exists.
const PATHS = ['', '/quote', '/services', '/domestic-shipping-canada', '/shipping-canada-to-usa', '/international-shipping-canada', '/how-it-works', '/faq', '/track', '/booking', '/about', '/contact'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
