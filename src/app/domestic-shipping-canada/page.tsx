import RoutePage from '@/components/sections/RoutePage';
import { pageMetadata } from '@/lib/seo';
import { domestic } from '@/lib/shipping-routes';

export const metadata = pageMetadata({ title: domestic.title, description: domestic.description, path: domestic.path });

export default function DomesticShippingPage() {
  return <RoutePage route={domestic} />;
}
