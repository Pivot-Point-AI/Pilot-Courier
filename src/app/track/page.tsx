import TrackClient from './TrackClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Track Your Courier Shipment | Pilot Courier';
const DESCRIPTION = 'Track your Pilot Courier shipment. Enter your tracking number to see live FedEx, UPS, DHL or Purolator updates until your parcel is delivered.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/track' });

export default function TrackPage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ path: '/track', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Track a Shipment', path: '/track' }])]} />
      <TrackClient />
    </>
  );
}
