import QuoteClient from './QuoteClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Compare Shipping Rates: Instant Quote';
const DESCRIPTION = 'Compare live shipping rates from UPS, FedEx, DHL, Purolator and more in seconds. Enter your route and parcel details to see price and speed side by side.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/quote' });

export default function QuotePage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ path: '/quote', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Get a Quote', path: '/quote' }])]} />
      <QuoteClient />
    </>
  );
}
