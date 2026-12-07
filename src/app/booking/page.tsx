import BookingClient from './BookingClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Book a Shipment: Rates, Labels, Pickup';
const DESCRIPTION = 'Choose a carrier rate, pay securely online and print your shipping label. Arrange a carrier pickup or drop your parcel off yourself.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/booking' });

export default function BookingPage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ path: '/booking', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Book a Shipment', path: '/booking' }])]} />
      <BookingClient />
    </>
  );
}
