import QuoteClient from './QuoteClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Get a Courier Quote from Canada | Compare Shipping Rates | Pilot Courier';
const DESCRIPTION = 'Get an instant courier quote from Canada. Compare FedEx, UPS, DHL and Purolator prices for documents and parcels, domestic and international, and book online 24/7.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/quote' });

export default function QuotePage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ path: '/quote', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Get a Quote', path: '/quote' }])]} />
      <QuoteClient />
    </>
  );
}
