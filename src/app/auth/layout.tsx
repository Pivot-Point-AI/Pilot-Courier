import { noIndexMetadata } from '@/lib/seo';

// Per-user page: kept out of search results.
export const metadata = noIndexMetadata('Account access');

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
