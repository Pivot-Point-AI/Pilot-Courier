'use client';
import { useState } from 'react';
import Link from 'next/link';
import CarrierLogo from '@/components/CarrierLogo';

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

function Status({ on, name }: { on: boolean; name: string }) {
  return (
    <span aria-label={`${name} is ${on ? 'active' : 'not active'}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${on ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${on ? 'bg-green-500' : 'bg-gray-400'}`} aria-hidden="true" />
      {on ? 'Active' : 'Not active'}
    </span>
  );
}

const OWN_ACCOUNT_LINK = 'Contact us to use your own carrier account';

export default function CarriersPage() {
  const [activeTab, setActiveTab] = useState<'pilot' | 'yours'>('pilot');

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Manage Carriers</h2>
        <Link href="/contact" className="text-xs font-semibold text-[#00529B] hover:underline">{OWN_ACCOUNT_LINK}</Link>
      </div>

      <div className="flex border-b border-gray-200 px-5 overflow-x-auto" role="tablist">
        {([['pilot', 'Pilot Courier Carriers'], ['yours', 'Your Carrier Accounts']] as const).map(([val, label]) => (
          <button key={val} role="tab" aria-selected={activeTab === val} onClick={() => setActiveTab(val)}
            className={`px-4 py-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${activeTab === val ? 'border-[#00529B] text-[#00529B]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'pilot' && (
        <div>
          <p className="px-5 py-3 text-xs text-gray-500 border-b border-gray-50">Carrier availability is managed by Pilot Courier.</p>
          <div className="hidden md:grid grid-cols-[1fr_auto_auto] gap-x-6 items-center px-5 py-2 border-b border-gray-50">
            <span className="text-xs font-semibold text-gray-500">Name</span>
            <span className="w-32" />
            <span className="text-xs font-semibold text-gray-500 w-28 text-right">Active</span>
          </div>
          <div className="divide-y divide-gray-50">
            {CARRIERS.map(({ name, active }) => (
              <div key={name} className="flex items-center justify-between gap-3 px-5 py-3 md:grid md:grid-cols-[1fr_auto_auto] md:gap-x-6">
                <span className="text-sm text-gray-700">{name}</span>
                <div className="flex justify-center md:w-32"><CarrierLogo carrier={name} className="w-24 h-9" /></div>
                <div className="flex justify-end md:w-28"><Status on={active} name={name} /></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'yours' && (
        <div className="px-6 py-12 text-center">
          <p className="text-gray-400 text-sm">No personal carrier accounts are connected.</p>
          <Link href="/contact" className="mt-4 inline-block px-5 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90">
            {OWN_ACCOUNT_LINK}
          </Link>
        </div>
      )}
    </div>
  );
}
