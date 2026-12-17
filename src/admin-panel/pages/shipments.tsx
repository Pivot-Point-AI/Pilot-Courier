'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, Package, RefreshCw, Search } from 'lucide-react';
import { adminApi, customerEmail, customerName, label, STATUSES } from '@/admin-panel/lib/api';
import { Empty, PageHeader, Pager, Spinner, downloadCsv } from '@/admin-panel/components/ui';
import ShipmentTable from '@/admin-panel/components/ShipmentTable';
import ShipmentDrawer from '@/admin-panel/components/ShipmentDrawer';

const CHIPS = [
  { id: '', label: 'All' }, { id: 'needs_action', label: 'Needs action' }, { id: 'paid', label: 'Paid' }, { id: 'label_pending', label: 'Label missing' },
  { id: 'label_generated', label: 'Label ready' }, { id: 'in_transit', label: 'In transit' }, { id: 'delivered', label: 'Delivered' }, { id: 'cancelled', label: 'Cancelled' },
];

function ShipmentsInner() {
  const params = useSearchParams();
  const initialQ = params.get('q') || '';
  const [rows, setRows] = useState<any[]>([]);
  const [pg, setPg] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState(initialQ);
  const [search, setSearch] = useState(initialQ);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<any>(null);

  // A new search from the top bar replaces the box.
  useEffect(() => { const n = params.get('q') || ''; setQ(n); setSearch(n); setPage(1); }, [params]);
  // Wait for typing to pause before searching.
  useEffect(() => { const t = setTimeout(() => { setSearch(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.shipments({ page, limit: 20, status: status && status !== 'needs_action' ? status : undefined, needsAction: status === 'needs_action' ? 1 : undefined, search: search || undefined });
      setRows(data.shipments); setPg(data.pagination);
    } catch { setRows([]); setPg(null); } finally { setLoading(false); }
  }, [page, status, search]);
  useEffect(() => { load(); }, [load]);

  const exportPage = () => downloadCsv(`shipments-page-${page}.csv`, [
    ['Shipment', 'Status', 'Customer', 'Email', 'From', 'To', 'Carrier', 'Amount', 'Currency', 'Created'],
    ...rows.map(s => [s.shipmentNumber, s.status, customerName(s), customerEmail(s),
      `${s.shipper?.city || ''} ${s.shipper?.province || ''}`, `${s.recipient?.city || ''} ${s.recipient?.province || ''}`,
      s.selectedRate?.carrierName, s.payment?.amount, s.payment?.currency, s.createdAt]),
  ]);

  return (
    <>
      <PageHeader title="Shipments" sub="Every booking. Click a row for the full record and actions.">
        <button className="btn btn-outline" onClick={load}><RefreshCw className="w-3.5 h-3.5" aria-hidden /> Refresh</button>
        <button className="btn btn-outline" onClick={exportPage} disabled={!rows.length}><Download className="w-3.5 h-3.5" aria-hidden /> Export page</button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden /><input className="input pl-9" aria-label="Search shipments" placeholder="Number, tracking, guest email, name" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick filters">
          {CHIPS.map(c => (
            <button key={c.id} onClick={() => { setStatus(c.id); setPage(1); }} aria-pressed={status === c.id}
              className={`h-8 px-3 rounded-full text-xs font-semibold border transition-colors ${status === c.id ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>{c.label}</button>
          ))}
          <select className="input !h-8 !w-auto !py-0 text-xs capitalize" aria-label="Other status" value={CHIPS.some(c => c.id === status) ? '' : status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">More statuses</option>
            {STATUSES.filter(s => !CHIPS.some(c => c.id === s)).map(s => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <Spinner /> : rows.length === 0 ? <Empty icon={Package} title="No shipments found" text="Try a different search or filter." /> : <ShipmentTable rows={rows} onOpen={setOpen} />}
        {pg && !loading && <Pager page={pg.page} pages={pg.pages} total={pg.total} onPage={setPage} />}
      </div>
      {open && <ShipmentDrawer shipment={open} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  );
}

export default function Shipments() {
  return <Suspense fallback={<Spinner />}><ShipmentsInner /></Suspense>;
}
