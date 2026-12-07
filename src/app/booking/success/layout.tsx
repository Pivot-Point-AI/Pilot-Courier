import { noIndexMetadata } from '@/lib/seo';

// Per-user page: kept out of search results.
export const metadata = noIndexMetadata('Booking confirmation');

export default function BookingSuccessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
