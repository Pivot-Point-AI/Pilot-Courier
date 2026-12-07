import { noIndexMetadata } from '@/lib/seo';

// Per-user page: kept out of search results.
export const metadata = noIndexMetadata('Admin');

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
