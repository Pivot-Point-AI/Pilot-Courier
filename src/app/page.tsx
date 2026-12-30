import HomeClient from './HomeClient';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Discounted Courier from Canada | Compare FedEx, UPS & DHL',
  description: 'Compare discounted courier rates from Canada with Pilot Courier. Ship documents and parcels across Canada, to the USA and to 220+ countries via FedEx, UPS, DHL and Purolator etc. Quote and book online 24/7.',
  path: '/',
});

export default function HomePage() {
  return <HomeClient />;
}
