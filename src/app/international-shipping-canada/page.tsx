import RoutePage from '@/components/sections/RoutePage';
import { pageMetadata } from '@/lib/seo';
import { international } from '@/lib/shipping-routes';

export const metadata = pageMetadata({ title: international.title, description: international.description, path: international.path });

export default function InternationalShippingPage() {
  return <RoutePage route={international} />;
}
