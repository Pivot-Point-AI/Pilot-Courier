import HomeClient from './HomeClient';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Pilot Courier: Compare & Book Shipping Rates in Canada',
  description: 'Compare shipping rates from UPS, FedEx, DHL, Purolator and more. Book shipments, print labels and track parcels in Canada and worldwide with Pilot Courier.',
  path: '/',
  absoluteTitle: true,
});

export default function HomePage() {
  return <HomeClient />;
}
