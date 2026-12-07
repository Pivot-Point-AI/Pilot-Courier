import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Private or per-user pages. Login/register are NOT listed here: they must stay crawlable so their
// `noindex` is seen (a blocked page can still be indexed as a bare URL if something links to it).
const PRIVATE_PATHS = ['/admin', '/account', '/booking/claim', '/booking/success', '/quote/results', '/api/'];

// AI search and assistant crawlers are named explicitly so the intent is unambiguous: public pages may
// be read, cited and used to answer questions about shipping with Pilot Courier. A crawler that has its
// own group ignores the `*` group, so the private-path list is repeated by sharing one rule.
const AI_CRAWLERS = [
  'GPTBot',            // OpenAI training / ChatGPT
  'OAI-SearchBot',     // ChatGPT search
  'ChatGPT-User',      // ChatGPT browsing on a user's request
  'ClaudeBot',         // Anthropic
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',     // Perplexity search index
  'Perplexity-User',
  'Google-Extended',   // Gemini / AI Overviews controls (does not affect Google Search ranking)
  'Applebot',
  'Applebot-Extended',
  'Bingbot',           // Bing and Microsoft Copilot
  'DuckAssistBot',
  'CCBot',             // Common Crawl, feeds many AI datasets
  'Meta-ExternalAgent',
  'Amazonbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
