'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Scale } from 'lucide-react';
import { adminApi, money, when } from '@/admin-panel/lib/api';
import { p } from '@/admin-panel/lib/paths';
import { Chip, Empty, PageHeader, Pager, Spinner } from '@/admin-panel/components/ui';

const TONE: Record<string, string> = { succeeded: 'green', processing: 'blue', needs_attention: 'red', unavailable: 'amber' };
const FILTERS = [{ id: '', label: 'All' }, { id: 'needs_attention', label: 'Needs attention' }, { id: 'processing', label: 'Processing' }, { id: 'succeeded', label: 'Succeeded' }, { id: 'unavailable', label: 'Unavailable' }];

export default function Adjustments() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    setData(null);
    adminApi.adjustmentList({ page, limit: 20, status: status || undefined }).then(r => setData(r.data)).catch(() => setData({ adjustments: [], summary: [], pagination: null, failed: true }));
  }, [page, status]);

  const sum = (st: string) => (data?.summary || []).find((x: any) => x.status === st);
  return (
    <>
      <PageHeader title="Weight adjustments" sub="Extra carrier charges passed on to customers after a parcel is re-weighed. Charge a new one from the shipment's record." />
      {data && !data.failed && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {[['succeeded', 'Collected'], ['processing', 'Processing'], ['needs_attention', 'Needs attention'], ['unavailable', 'Unavailable']].map(([k, label]) => (
            <div key={k} className="card p-4"><p className="text-[13px] text-slate-500">{label}</p><p className="text-2xl font-bold text-brand-navy">{sum(k)?.count ?? 0}</p><p className="text-xs text-slate-400">{money(sum(k)?.amount ?? 0, '').trim()} total</p></div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5 mb-4" role="group" aria-label="Filter">
        {FILTERS.map(c => <button key={c.id} aria-pressed={status === c.id} onClick={() => { setStatus(c.id); setPage(1); }} className={`h-8 px-3 rounded-full text-xs font-semibold border transition-colors ${status === c.id ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>{c.label}</button>)}
      </div>
      <div className="card overflow-hidden">
        {!data ? <Spinner /> : data.failed ? <Empty icon={Scale} title="Could not load adjustments" text="Check your connection and try again." /> : data.adjustments.length === 0 ? <Empty icon={Scale} title="No adjustments" text="Weight adjustments you charge will be listed here." /> : (
          <div className="overflow-x-auto"><table className="w-full">
            <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['Shipment', 'Invoice line', 'Carrier extra', 'Charged', 'Booked → carrier weight', 'Status', 'When'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.adjustments.map((a: any) => (
                <tr key={a._id}>
                  <td className="td font-mono text-xs font-semibold">{a.shipmentNumber ? <Link className="text-brand-navy hover:underline" href={p(`/shipments?q=${encodeURIComponent(a.shipmentNumber)}`)}>{a.shipmentNumber}</Link> : '—'}</td>
                  <td className="td">{a.invoiceReference}</td>
                  <td className="td whitespace-nowrap">{money(a.carrierAmount, a.currency)}</td>
                  <td className="td font-semibold whitespace-nowrap">{money(a.amount, a.currency)}</td>
                  <td className="td text-xs">{[a.bookedWeight, a.carrierWeight].filter(Boolean).join(' → ') || '—'}</td>
                  <td className="td"><Chip tone={TONE[a.status] || 'slate'}>{String(a.status).replace('_', ' ')}</Chip>{a.reason && <p className="text-xs text-slate-400 mt-1 max-w-xs">{a.reason}</p>}</td>
                  <td className="td text-xs text-slate-400 whitespace-nowrap">{when(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        {data?.pagination && <Pager page={data.pagination.page} pages={data.pagination.pages} total={data.pagination.total} onPage={setPage} />}
      </div>
    </>
  );
}
