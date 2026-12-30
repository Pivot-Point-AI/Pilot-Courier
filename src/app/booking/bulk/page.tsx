import BulkClient from './BulkClient';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Bulk Shipping: Upload a CSV of Orders | Pilot Courier',
  description: 'Upload a CSV of orders and manage bulk shipments with Pilot Courier.',
  path: '/booking/bulk',
});

export default function BulkShippingPage() {
  return <BulkClient />;
}
