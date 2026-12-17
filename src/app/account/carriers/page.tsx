'use client';
import Link from 'next/link';
import CarrierLogo from '@/components/CarrierLogo';
import { PageHeader, Panel, Pill, btn } from '../_ui/kit';

// The carrier list and its Active state follow netParcel's Manage Carriers page. It is a read-only view of
// which carriers are live on this account: availability is set by Pilot Courier, not by the customer.
const CARRIERS: { name: string; active: boolean }[] = [
  { name: 'Canada Post', active: true },
  { name: 'Canpar', active: true },
  { name: 'DayAndRoss', active: false },
  { name: 'DHL', active: true },
  { name: 'FedEx', active: true },
  { name: 'Freight', active: false },
  { name: 'GLS Canada', active: false },
  { name: 'ICS', active: true },
  { name: 'Loomis', active: false },
  { name: 'Polaris', active: false },
  { name: 'Purolator', active: true },
  { name: 'UniUni', active: false },
  { name: 'UPS', active: true },
  { name: 'USPS', active: false },
  { name: 'USPS GDE', active: false },
];

const ACTIVE = CARRIERS.filter(c => c.active);
const INACTIVE = CARRIERS.filter(c => !c.active);

export default function CarriersPage() {
  return (
    <>
      <PageHeader title="Carriers" description="These are the carriers you can compare and book with. Pilot Courier manages which ones are available." />

      <Panel title="Available to you" action={<Pill tone="green">{ACTIVE.length} active</Pill>}>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-8 px-5 sm:px-6 py-8">
          {ACTIVE.map(({ name }) => (
            <li key={name} className="w-[132px] lg:w-[150px] flex flex-col items-center gap-3">
              <CarrierLogo carrier={name} className="w-28 h-12" />
              <span className="text-sm font-medium text-slate-900">{name}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="mt-6 grid lg:grid-cols-2 gap-6">
        <Panel title="Not active on your account">
          <ul className="flex flex-wrap gap-2 px-5 sm:px-6 py-5">
            {INACTIVE.map(({ name }) => <li key={name} className="px-3 py-1.5 rounded-lg bg-slate-100 text-sm text-slate-700">{name}</li>)}
          </ul>
        </Panel>
        <Panel title="Your own carrier accounts">
          <div className="px-5 sm:px-6 py-5">
            <p className="text-sm text-slate-600">No personal carrier accounts are connected. If you already have an account with a carrier, contact us to use it here.</p>
            <Link href="/contact" className={`${btn()} mt-4`}>Contact us</Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
