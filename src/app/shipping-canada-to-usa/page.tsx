import RoutePage from '@/components/sections/RoutePage';
import { pageMetadata } from '@/lib/seo';
import { usa } from '@/lib/shipping-routes';

export const metadata = pageMetadata({ title: usa.title, description: usa.description, path: usa.path });

export default function CanadaToUsaPage() {
  return <RoutePage route={usa} />;
}
