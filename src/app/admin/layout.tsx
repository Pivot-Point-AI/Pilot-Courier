import { noIndexMetadata } from '@/lib/seo';
import AdminRoot from '@/admin-panel/AdminRoot';

// Staff area: kept out of search results. AdminRoot adds the sidebar layout and the staff-only check.
export const metadata = noIndexMetadata('Admin');

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminRoot>{children}</AdminRoot>;
}
