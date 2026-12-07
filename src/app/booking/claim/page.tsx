import type { Metadata } from 'next';
import ClaimClient from './ClaimClient';

// Private, per-customer page: never indexed, and the referrer is withheld from anything linked from it.
export const metadata: Metadata = {
  title: 'Unlock your shipping label — Pilot Courier',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function ClaimPage() {
  return <ClaimClient />;
}
