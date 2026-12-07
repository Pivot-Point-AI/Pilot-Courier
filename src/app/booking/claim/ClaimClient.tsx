'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { COMPANY, COMPANY_MAILTO } from '@/lib/company';
import { readRecovery, writeRecovery } from '@/lib/guest';
import { GuestClaimPanel } from '../_components/GuestClaimPanel';

const ID_PATTERN = /^[a-f\d]{24}$/i;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/**
 * The page behind the link in the receipt email: /booking/claim?s=<shipment>#t=<secret>.
 * The secret is in the fragment, so it is never sent to any server or written to an access log. It is moved into
 * this tab's session storage and removed from the address bar straight away.
 */
export default function ClaimClient() {
  const [state, setState] = useState<{ shipmentId: string; token: string } | 'invalid' | null>(null);

  useEffect(() => {
    const shipmentId = new URLSearchParams(window.location.search).get('s') || '';
    const fromLink = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('t') || '';
    const token = TOKEN_PATTERN.test(fromLink) ? fromLink : readRecovery(shipmentId) || '';
    if (!ID_PATTERN.test(shipmentId) || !TOKEN_PATTERN.test(token)) { setState('invalid'); return; }
    writeRecovery(shipmentId, token);
    if (window.location.hash) window.history.replaceState(null, '', `${window.location.pathname}?s=${shipmentId}`);
    setState({ shipmentId, token });
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      <Navbar />
      <div className="pt-28 pb-16 px-4">
        <div className="max-w-xl mx-auto">
          {state === null && <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-brand-orange" /></div>}
          {state === 'invalid' && (
            <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
              <h1 className="text-lg font-bold text-brand-navy mb-2">This link is not valid</h1>
              <p className="text-sm text-gray-500 mb-4">
                It may be incomplete, expired or already used. Open the most recent email we sent you, or sign in to find the shipment in your account.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link href="/auth/login?next=/account/shipments" className="px-5 py-2 text-sm font-semibold rounded text-white bg-brand-navy">Sign in</Link>
                <a href={COMPANY_MAILTO} className="px-5 py-2 text-sm font-semibold rounded border border-gray-300 text-gray-600">Contact {COMPANY.email}</a>
              </div>
            </div>
          )}
          {state && state !== 'invalid' && (
            <>
              <h1 className="sr-only">Unlock your shipping label</h1>
              <GuestClaimPanel shipmentId={state.shipmentId} proof={{ recoveryToken: state.token }} />
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
