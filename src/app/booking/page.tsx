import BookingClient from './BookingClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Book a Courier Shipment Online | Pilot Courier Canada';
const DESCRIPTION = 'Book your courier shipment online with Pilot Courier. Enter sender and receiver details, choose pickup or drop-off, pay securely and print your shipping label.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/booking' });

export default function BookingPage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ path: '/booking', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Book a Shipment', path: '/booking' }])]} />
      <BookingClient />
    </>
  );
}
