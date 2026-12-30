import ContactClient from './ContactClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Contact Pilot Courier Mississauga | Phone, Email, Hours';
const DESCRIPTION = 'Contact Pilot Courier for courier quotes and shipment help. Call 647-701-7778 or 1-888-200-1845, or email support@pilotcourier.com.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/contact' });

export default function ContactPage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ type: 'ContactPage', path: '/contact', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Contact', path: '/contact' }])]} />
      <ContactClient />
    </>
  );
}
