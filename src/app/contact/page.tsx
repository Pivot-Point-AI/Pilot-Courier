import ContactClient from './ContactClient';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Contact Us: Phone, Email, Support Hours';
const DESCRIPTION = 'Call, email or message the Pilot Courier team in Mississauga, Ontario for shipping support, billing questions or partnership enquiries.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/contact' });

export default function ContactPage() {
  return (
    <>
      <JsonLd graph={[webPageSchema({ type: 'ContactPage', path: '/contact', name: TITLE, description: DESCRIPTION }), breadcrumbSchema([{ name: 'Contact', path: '/contact' }])]} />
      <ContactClient />
    </>
  );
}
