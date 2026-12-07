import TrackClient from './TrackClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Track Your Shipment';
const DESCRIPTION = 'Track your parcel with its tracking number and follow it to delivery on the carrier\'s live tracking page.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/track' });

export default function TrackPage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ path: '/track', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Track a Shipment', path: '/track' }])]} />
      <TrackClient />
    </>
  );
}
