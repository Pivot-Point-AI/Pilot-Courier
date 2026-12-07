import { noIndexMetadata } from '@/lib/seo';

// Per-user page: kept out of search results.
export const metadata = noIndexMetadata('Your shipping quotes');

export default function QuoteResultsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
