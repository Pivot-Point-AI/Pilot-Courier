'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { shipmentApi } from '@/lib/api';
import CarrierLogo from '@/components/CarrierLogo';
import {
  Search, RefreshCw, Loader2, Download, RotateCcw,
  XCircle, Truck, Printer, ChevronLeft, ChevronRight,
  RotateCw, Link2, Package,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { torontoDate } from '@/lib/dates';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_BADGE: Record<string, string> = {
  pending_payment: 'bg-yellow-100 text-yellow-700',
  paid:            'bg-blue-100 text-blue-700',
  label_generated: 'bg-indigo-100 text-indigo-700',
  pickup_scheduled:'bg-purple-100 text-purple-700',
  in_transit:      'bg-cyan-100 text-cyan-700',
  out_for_delivery:'bg-orange-100 text-orange-700',
  delivered:       'bg-green-100 text-green-700',
  cancelled:       'bg-red-100 text-red-700',
  refunded:        'bg-gray-100 text-gray-500',
  exception:       'bg-red-100 text-red-700',
};

const STATUS_LABEL: Record<string, string> = {
  pending_payment:  'Pending Payment',
  paid:             'Paid',
  label_generated:  'Ready For Shipping',
  pickup_scheduled: 'Ready For Shipping',
  in_transit:       'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered:        'Delivered',
  cancelled:        'Cancelled',
  refunded:         'Refunded',
  exception:        'Exception',
};

// A paid shipment whose carrier order could not be created is netParcel's "Exception".
const effectiveStatus = (s: any): string =>
  (s.status === 'paid' || s.status === 'label_pending') && s.labelFailure ? 'exception' : s.status;

const STATUS_STRIPE: Record<string, string> = {
  pending_payment: 'bg-yellow-400', paid: 'bg-blue-400', label_generated: 'bg-indigo-400',
  pickup_scheduled: 'bg-purple-400', in_transit: 'bg-cyan-400', out_for_delivery: 'bg-orange-400',
  delivered: 'bg-green-400', cancelled: 'bg-red-400', refunded: 'bg-gray-300', exception: 'bg-red-400',
};

// netParcel's status list. Each entry may cover several of our internal statuses (comma list, handled by the API).
const STATUS_FILTER_OPTIONS = [
  { val: '', label: '' },
  { val: 'label_generated,pickup_scheduled', label: 'Ready For Shipping' },
  { val: 'in_transit,out_for_delivery', label: 'In Transit' },
  { val: 'delivered', label: 'Delivered' },
  { val: 'cancelled', label: 'Cancelled' },
  { val: 'exception', label: 'Exception' },
  { val: 'pending_payment', label: 'Pending Payment' },
];

const CARRIER_OPTIONS = ['Asendia', 'Canada Post', 'Canpar', 'Day & Ross', 'DHL', 'FedEx', 'GLS', 'ICS', 'Koorier', 'Loomis', 'Purolator', 'UPS', 'USPS'];
const PER_PAGE_OPTIONS = [20, 30, 40, 50, 100];
const COPY_OPTIONS = Array.from({ length: 11 }, (_, i) => String(i).padStart(2, '0'));

function StatusCell({ s }: { s: any }) {
  const status = effectiveStatus(s);
  const cls = STATUS_BADGE[status] || 'bg-gray-100 text-gray-500';
  const method = s.pickupDetails?.method;
  let sub: { text: string; red?: boolean } | null = null;
  if (status === 'label_generated' || status === 'pickup_scheduled') {
    sub = method === 'schedule_pickup' ? { text: 'Pick-up scheduled' } : method === 'drop_off' ? { text: 'Drop-off at carrier' } : null;
  } else if (status === 'exception') {
    sub = { text: 'Label not issued yet', red: true };
  }
  return (
    <div>
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${cls}`}>
        {STATUS_LABEL[status] || status.replace(/_/g, ' ')}
      </span>
      {sub && <p className={`text-xs mt-0.5 ${sub.red ? 'text-red-600' : 'text-gray-400'}`}>{sub.text}</p>}
    </div>
  );
}

// ─── Filters ──────────────────────────────────────────────────────────────────
interface Filters {
  dateFrom: string; dateTo: string; status: string; tracking: string; reference: string;
  carrier: string; service: string; orderFrom: string; orderTo: string; shipFromTo: string;
  sortBy: 'order' | 'date'; sortDir: 'asc' | 'desc'; perPage: number; includeCancelled: boolean;
}
const defaultFilters = (): Filters => {
  const d = new Date(); d.setDate(d.getDate() - 45);
  return {
    dateFrom: torontoDate(d), dateTo: torontoDate(), status: '', tracking: '', reference: '',
    carrier: '', service: '', orderFrom: '', orderTo: '', shipFromTo: '',
    // Newest first, which is how netParcel lists "Most Recent Shipments".
    sortBy: 'order', sortDir: 'desc', perPage: 20, includeCancelled: false,
  };
};

// ─── PDF helpers (labels are repeated client-side, nothing is regenerated) ───
const dataUriToBytes = (uri: string): Uint8Array => {
  const bin = atob(uri.includes(',') ? uri.split(',')[1] : uri);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};

const savePdf = (url: string, filename: string) => {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
};

const csvCell = (v: unknown): string => {
  let t = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // never let a spreadsheet run a cell as a formula
  return `"${t.replace(/"/g, '""')}"`;
};

const totalWeight = (s: any) => (s.parcels || []).reduce((t: number, p: any) => t + (p.weight || 0) * (p.quantity || 1), 0);
const weightUnit = (s: any) => (s.parcels?.[0]?.weightUnit || 'lbs').toUpperCase();
const fmtWeight = (s: any) => `${totalWeight(s).toFixed(2)} ${weightUnit(s)}`;
const fmtMoney = (amount: unknown, currency?: string) =>
  typeof amount === 'number' ? `$${amount.toFixed(2)} ${currency || ''}`.trim() : '';
const hasLabel = (s: any) => ['label_generated','pickup_scheduled','in_transit','out_for_delivery','delivered'].includes(s.status);
const hasBilled = (s: any) => !!s.billed && (!!s.billed.weight || typeof s.billed.charge === 'number');

export default function HistoryTrackingPage() {
  const router = useRouter();

  // `draft` is what the form shows; `applied` is what the list was loaded with (Search commits the draft).
  const [draft, setDraft] = useState<Filters>(defaultFilters);
  const [applied, setApplied] = useState<Filters>(defaultFilters);
  const setField = <K extends keyof Filters>(k: K, v: Filters[K]) => setDraft(d => ({ ...d, [k]: v }));

  // Data
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);
  const [services, setServices] = useState<string[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [printing, setPrinting] = useState<string | null>(null); // shipment id, or 'bulk'
  const [labelCopies, setLabelCopies] = useState('01');
  const [customsCopies, setCustomsCopies] = useState('03');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const f = applied;
        const params: Parameters<typeof shipmentApi.getMyShipments>[0] = {
          page, limit: f.perPage,
          dateFrom: f.dateFrom || undefined,
          dateTo: f.dateTo || undefined,
          sortBy: f.sortBy, sortDir: f.sortDir,
          tracking: f.tracking.trim() || undefined,
          reference: f.reference.trim() || undefined,
          shipFromTo: f.shipFromTo.trim() || undefined,
          carrier: f.carrier || undefined,
          service: f.service || undefined,
          orderFrom: f.orderFrom.trim() || undefined,
          orderTo: f.orderTo.trim() || undefined,
        };
        if (f.status) params.status = f.status;
        else if (!f.includeCancelled) params.excludeStatus = 'cancelled'; // netParcel hides cancelled unless asked
        const { data } = await shipmentApi.getMyShipments(params);
        if (cancelled) return;
        setShipments(data.shipments || []);
        setPagination(data.pagination);
        if (Array.isArray(data.filterOptions?.services)) setServices(data.filterOptions.services);
        setSelected(new Set());
      } catch {
        if (!cancelled) toast.error('Failed to load shipments.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [applied, page, reloadKey]);

  const loadShipments = () => setReloadKey(k => k + 1);
  const handleSearch = () => { setApplied({ ...draft }); setPage(1); setReloadKey(k => k + 1); };
  const handleReset = () => {
    const d = defaultFilters();
    setDraft(d); setApplied(d); setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };
  const selectAll = () => setSelected(new Set(shipments.map(s => s._id)));
  const clearAll  = () => setSelected(new Set());

  // Save List: the rows currently shown, as a CSV file.
  const handleSaveList = () => {
    if (!shipments.length) { toast.error('There is nothing to save.'); return; }
    const header = ['Shipping Date', 'Order #', 'Tracking #', 'Carrier', 'Service', 'Quoted Weight', 'Billed Weight', 'Quoted Charge', 'Billed Charge', 'Shipped To', 'Status'];
    const rows = shipments.map(s => [
      s.createdAt ? torontoDate(new Date(s.createdAt)) : '',
      s.shipmentNumber, s.trackingNumber || '',
      s.selectedRate?.carrierName || '', s.selectedRate?.serviceName || '',
      fmtWeight(s), s.billed?.weight || '',
      fmtMoney(s.payment?.amount, s.payment?.currency), s.billed ? fmtMoney(s.billed.charge, s.billed.currency || s.payment?.currency) : '',
      [s.recipient?.company || s.recipient?.name, s.recipient?.city, s.recipient?.country].filter(Boolean).join(', '),
      STATUS_LABEL[effectiveStatus(s)] || s.status,
    ]);
    const csv = [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    savePdf(url, `shipments-${torontoDate()}.csv`);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  // Print Label: one PDF with every chosen shipment's label repeated "Shipping Label Copies" times, followed by its
  // customs documents repeated "Customs Label Copies" times (international shipments only). The stored PDFs are
  // copied page by page; nothing is regenerated and nothing is sent anywhere.
  const printLabels = async (list: any[], busyKey: string) => {
    const labelN = parseInt(labelCopies, 10) || 0;
    const customsN = parseInt(customsCopies, 10) || 0;
    if (!list.length) { toast.error('Select at least one shipment.'); return; }
    if (labelN === 0 && customsN === 0) { toast.error('Set at least one label or customs copy to print.'); return; }
    setPrinting(busyKey);
    // Open the tab now (inside the click) so the browser does not block it after the downloads finish.
    const win = window.open('', '_blank');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const out = await PDFDocument.create();
      const addCopies = async (bytes: Uint8Array, copies: number) => {
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        for (let i = 0; i < copies; i++) {
          const pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach(p => out.addPage(p));
        }
      };
      const skipped: string[] = [];
      for (const s of list) {
        let added = false;
        if (hasLabel(s) && labelN > 0) {
          try {
            const { data } = await shipmentApi.downloadLabel(s._id);
            await addCopies(dataUriToBytes(data.label), labelN);
            added = true;
          } catch { /* reported below */ }
        }
        if (s.shipmentType === 'international' && hasLabel(s) && customsN > 0) {
          try {
            const { data } = await shipmentApi.downloadDocuments(s._id);
            const docs = data.documents || [];
            const customs = docs.filter(d => /custom|invoice|commercial|cn2[23]/i.test(d.name));
            for (const d of (customs.length ? customs : docs)) { await addCopies(dataUriToBytes(d.document), customsN); added = true; }
          } catch { /* reported below */ }
        }
        if (!added) skipped.push(s.shipmentNumber);
      }
      if (out.getPageCount() === 0) {
        win?.close();
        toast.error(skipped.length ? 'No label is available yet for the selected shipment(s).' : 'Nothing to print.');
        return;
      }
      const bytes = await out.save();
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
      if (win) win.location.href = url;
      else savePdf(url, `labels-${torontoDate()}.pdf`);
      setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
      if (skipped.length) toast(`No label was added for: ${skipped.join(', ')}.`, { icon: 'ℹ️', duration: 6000 });
    } catch (err: any) {
      win?.close();
      toast.error(err?.response?.data?.message || 'Could not prepare the labels. Please try again.');
    } finally {
      setPrinting(null);
    }
  };

  const handlePrintSelected = () => printLabels(shipments.filter(s => selected.has(s._id)), 'bulk');

  const handleRepeat = (s: any) => {
    const qf = {
      originPostal: s.shipper?.postalCode || '',
      originCity: s.shipper?.city || '',
      originProvince: s.shipper?.province || '',
      originCountry: s.shipper?.country || 'CA',
      originResidential: s.shipper?.isResidential || false,
      destinationPostal: s.recipient?.postalCode || '',
      destinationCity: s.recipient?.city || '',
      destinationProvince: s.recipient?.province || '',
      destinationCountry: s.recipient?.country || 'CA',
      destinationResidential: s.recipient?.isResidential || false,
      weightUnit: s.parcels?.[0]?.weightUnit || 'lbs',
      dimensionUnit: s.parcels?.[0]?.dimensionUnit || 'in',
      shipmentType: s.shipmentType || 'domestic',
      packages: (s.parcels || []).map((p: any) => ({
        id: Math.random().toString(36).slice(2),
        length: String(p.length || ''), width: String(p.width || ''), height: String(p.height || ''),
        weight: String(p.weight || ''), insuranceAmount: String(p.insuranceAmount || '0.00'),
        specialHandling: p.specialHandling || false, description: p.description || '',
      })),
    };
    sessionStorage.setItem('pc_quote_form', JSON.stringify(qf));
    toast.success('Shipment details loaded — rate and rebook!');
    router.push('/booking');
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this shipment?')) return;
    try {
      const { data } = await shipmentApi.cancel(id, 'Customer requested cancellation');
      toast.success(`Cancelled. ${data.refundNote}`);
      loadShipments();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Cancellation failed.');
    }
  };

  const cancellable = (s: any) => ['pending_payment','paid','label_generated','pickup_scheduled'].includes(s.status);

  const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-CA', { day: '2-digit', month: 'short', year: '2-digit' });

  return (
    <div className="space-y-4">
      {/* ── Search & Filter ── */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="px-5 py-3 border-b border-gray-100">
          <h2 className="font-semibold text-gray-700 text-sm">Search &amp; Filter</h2>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-3 text-sm">
            {/* Column 1 */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Select time period</label>
                <div className="flex gap-1 items-center">
                  <input type="date" value={draft.dateFrom} onChange={e => setField('dateFrom', e.target.value)}
                    className="flex-1 min-w-0 border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
                  <input type="date" value={draft.dateTo} onChange={e => setField('dateTo', e.target.value)}
                    className="flex-1 min-w-0 border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Order Status</label>
                <select value={draft.status} onChange={e => setField('status', e.target.value)}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy bg-white">
                  {STATUS_FILTER_OPTIONS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Tracking #</label>
                <input type="text" value={draft.tracking} onChange={e => setField('tracking', e.target.value)} maxLength={100}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Reference</label>
                <input type="text" value={draft.reference} onChange={e => setField('reference', e.target.value)} maxLength={100}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Carrier</label>
                <select value={draft.carrier} onChange={e => setField('carrier', e.target.value)}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy bg-white">
                  <option value="" />
                  {CARRIER_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Order ID</label>
                <div className="flex gap-2 items-center">
                  <input type="text" inputMode="numeric" value={draft.orderFrom} onChange={e => setField('orderFrom', e.target.value)} maxLength={20}
                    className="flex-1 min-w-0 border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
                  <span className="text-xs text-gray-500">To</span>
                  <input type="text" inputMode="numeric" value={draft.orderTo} onChange={e => setField('orderTo', e.target.value)} maxLength={20}
                    className="flex-1 min-w-0 border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Shipped From/To</label>
                <input type="text" value={draft.shipFromTo} onChange={e => setField('shipFromTo', e.target.value)} maxLength={100}
                  title="Name, company, city or postal code of the sender or the recipient"
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy" />
              </div>
            </div>

            {/* Column 3 */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Service</label>
                <select value={draft.service} onChange={e => setField('service', e.target.value)}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy bg-white">
                  <option value="" />
                  {[...new Set([...(draft.service ? [draft.service] : []), ...services])].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Sort by</label>
                <div className="flex gap-1">
                  <select value={draft.sortBy} onChange={e => setField('sortBy', e.target.value as Filters['sortBy'])}
                    className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-brand-navy bg-white">
                    <option value="order">Order #</option>
                    <option value="date">Shipment Date</option>
                  </select>
                  <select value={draft.sortDir} onChange={e => setField('sortDir', e.target.value as Filters['sortDir'])}
                    className="w-20 border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-brand-navy bg-white">
                    <option value="asc">Asc</option>
                    <option value="desc">Desc</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Results Per Page</label>
                <select value={draft.perPage} onChange={e => setField('perPage', Number(e.target.value))}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-brand-navy bg-white">
                  {PER_PAGE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer select-none pt-1">
                <input type="checkbox" checked={draft.includeCancelled} onChange={e => setField('includeCancelled', e.target.checked)} className="accent-brand-navy" />
                Include Cancelled Shipments
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1 md:justify-end">
            <button onClick={handleSearch}
              className="px-6 py-2 text-sm font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 transition-all flex items-center justify-center gap-2 flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5" /> Search
            </button>
            <button onClick={handleSaveList} title="Download the shipments shown below as a CSV file"
              className="px-5 py-2 text-sm font-semibold border border-gray-300 rounded text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all bg-white flex-1 sm:flex-initial flex items-center justify-center gap-2">
              <Download className="w-3.5 h-3.5" /> Save List
            </button>
            <button onClick={handleReset}
              className="px-5 py-2 text-sm font-semibold border border-gray-300 rounded text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all bg-white flex-1 sm:flex-initial">
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* ── Results table ── */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* Table header bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-700 text-sm">
            {loading ? 'Loading...' : `${pagination?.total ?? shipments.length} Shipment${(pagination?.total ?? shipments.length) !== 1 ? 's' : ''}`}
          </h3>
          <div className="flex items-center gap-3 flex-wrap">
            {/* Label copies */}
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Shipping Label Copies</span>
              <select value={labelCopies} onChange={e => setLabelCopies(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-brand-navy bg-white w-16">
                {COPY_OPTIONS.map(n => <option key={n}>{n}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Customs Label Copies</span>
              <select value={customsCopies} onChange={e => setCustomsCopies(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-brand-navy bg-white w-16">
                {COPY_OPTIONS.map(n => <option key={n}>{n}</option>)}
              </select>
            </div>
            <button onClick={handlePrintSelected} disabled={printing === 'bulk'}
              className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 disabled:opacity-60 transition-all">
              {printing === 'bulk' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />} Print Label
            </button>
            <button onClick={loadShipments} className="p-1.5 text-gray-400 hover:text-brand-navy transition-colors" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link href="/booking" className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-brand-orange text-white hover:bg-orange-600 transition-all">
              <Package className="w-3.5 h-3.5" /> New Shipment
            </Link>
          </div>
        </div>

        {/* Select all / clear all */}
        <div className="flex items-center gap-4 px-5 py-2 border-b border-gray-100 text-xs">
          <button onClick={selectAll} className="text-brand-orange hover:underline font-medium">Select All</button>
          <button onClick={clearAll} className="text-gray-400 hover:underline">Clear All</button>
          {selected.size > 0 && <span className="text-gray-500">{selected.size} selected</span>}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-brand-orange" />
          </div>
        ) : shipments.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No shipments found matching your filters.</p>
            <button onClick={handleReset} className="mt-3 text-xs text-brand-orange hover:underline">Reset Filters</button>
          </div>
        ) : (
          <>
          {/* Mobile cards */}
          <div className="md:hidden p-3 space-y-3 bg-gray-50">
            {shipments.map((s: any) => {
              const carrierName = s.selectedRate?.carrierName || '';
              const serviceName = s.selectedRate?.serviceName || '';
              return (
              <div key={s._id} className={`relative rounded-2xl border bg-white shadow-sm hover:shadow-md overflow-hidden transition-all ${selected.has(s._id) ? 'border-brand-orange ring-1 ring-brand-orange/30' : 'border-gray-200'}`}>
                {/* Status accent stripe */}
                <span className={`absolute left-0 top-0 bottom-0 w-1 ${STATUS_STRIPE[effectiveStatus(s)] || 'bg-gray-200'}`} />

                {/* Card header */}
                <div className="flex items-center gap-3 px-4 pt-4 pl-5">
                  <input
                    type="checkbox"
                    checked={selected.has(s._id)}
                    onChange={() => toggleSelect(s._id)}
                    className="accent-brand-navy w-4 h-4 flex-shrink-0"
                  />
                  <CarrierLogo carrier={carrierName} service={serviceName} className="w-20 h-10" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/account/shipments/${s._id}`} className="font-mono text-[13px] font-bold text-gray-800 tracking-tight hover:underline block">{s.shipmentNumber}</Link>
                    <p className="text-[11px] text-gray-400">{fmtDate(s.createdAt)}</p>
                  </div>
                  <StatusCell s={s} />
                </div>

                {/* Service line */}
                <div className="px-4 pl-5 pt-3">
                  <p className="text-[13px] font-semibold text-gray-700">{carrierName || 'Carrier TBD'} <span className="text-gray-400 font-normal">· {s.selectedRate?.serviceName || '—'}</span></p>
                </div>

                {/* Body */}
                <div className="px-4 pl-5 pt-3 pb-4 space-y-3 text-xs">
                  <div className="flex items-start gap-2 text-gray-600">
                    <svg className="w-3.5 h-3.5 mt-0.5 text-gray-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" /><circle cx="12" cy="9" r="2.5" />
                    </svg>
                    <p className="truncate"><span className="text-gray-400">To </span>{s.recipient?.company || s.recipient?.name}, {s.recipient?.city}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Weight</p>
                      <p className="text-gray-700 font-medium">{fmtWeight(s)}</p>
                      {s.billed?.weight && <p className="text-[11px] text-gray-500">Billed {s.billed.weight}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Total Charge</p>
                      <p className="font-bold text-brand-navy text-base leading-tight">${s.payment?.amount?.toFixed(2)} <span className="text-[10px] font-normal text-gray-400">{s.payment?.currency}</span></p>
                      {hasBilled(s) && typeof s.billed.charge === 'number' && <p className="text-[11px] text-gray-500">Billed {fmtMoney(s.billed.charge, s.billed.currency || s.payment?.currency)}</p>}
                    </div>
                  </div>

                  {s.trackingNumber && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-gray-200 px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Tracking #</p>
                        <Link href={`/track?number=${s.trackingNumber}`} className="font-mono text-xs font-semibold text-brand-orange hover:underline truncate block">
                          {s.trackingNumber}
                        </Link>
                      </div>
                      <button
                        title="Copy tracking link"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/track?number=${s.trackingNumber}`);
                          toast.success('Tracking link copied!');
                        }}
                        className="p-1.5 text-gray-400 hover:text-brand-navy transition-colors rounded-lg hover:bg-gray-100 flex-shrink-0"
                      >
                        <Link2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-3 border-t border-gray-100 divide-x divide-gray-100 bg-gray-50/60">
                  {hasLabel(s) ? (
                    <button
                      onClick={() => printLabels([s], s._id)}
                      disabled={printing === s._id}
                      className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-brand-navy transition-colors"
                    >
                      {printing === s._id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <RotateCw className="w-4 h-4" />}
                      Label
                    </button>
                  ) : (
                    <button onClick={() => s.trackingNumber && router.push(`/track?number=${s.trackingNumber}`)}
                      className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-brand-navy transition-colors">
                      <Truck className="w-4 h-4" />
                      Track
                    </button>
                  )}

                  <button
                    onClick={() => handleRepeat(s)}
                    className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-green-600 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Repeat
                  </button>

                  {cancellable(s) ? (
                    <button
                      onClick={() => handleCancel(s._id)}
                      className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  ) : (
                    <div className="flex items-center justify-center text-gray-300 text-[11px]">—</div>
                  )}
                </div>
              </div>
              );
            })}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="w-8 px-3 py-3" />
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Shipping Date</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Order #</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Tracking #</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Service &amp; Carrier</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    <span className="block">Quoted Weight</span>
                    <span className="block text-gray-300">Billed Weight</span>
                  </th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    <span className="block">Quoted Charge</span>
                    <span className="block text-gray-300">Billed Charge</span>
                  </th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Shipped To</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {shipments.map((s: any) => (
                  <tr key={s._id} className={`hover:bg-gray-50 transition-colors ${selected.has(s._id) ? 'bg-orange-50' : ''}`}>
                    {/* Checkbox */}
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(s._id)}
                        onChange={() => toggleSelect(s._id)}
                        className="accent-brand-navy w-4 h-4"
                      />
                    </td>

                    {/* Shipping Date */}
                    <td className="px-3 py-3 text-gray-600 whitespace-nowrap text-xs">
                      {fmtDate(s.createdAt)}
                    </td>

                    {/* Order # */}
                    <td className="px-3 py-3">
                      <Link href={`/account/shipments/${s._id}`} className="font-mono text-xs font-semibold text-brand-navy hover:text-brand-orange hover:underline">{s.shipmentNumber}</Link>
                      {s.netparcelOrderId && (
                        <p className="text-xs text-gray-400">{s.netparcelOrderId}</p>
                      )}
                    </td>

                    {/* Tracking # */}
                    <td className="px-3 py-3">
                      {s.trackingNumber ? (
                        <Link href={`/track?number=${s.trackingNumber}`}
                          className="font-mono text-xs text-brand-orange hover:underline">
                          {s.trackingNumber.length > 14 ? s.trackingNumber.slice(0, 14) + '…' : s.trackingNumber}
                        </Link>
                      ) : <span className="text-gray-300 text-xs">—</span>}
                    </td>

                    {/* Service & Carrier */}
                    <td className="px-3 py-3">
                      <p className="font-semibold text-gray-800 text-xs">{s.selectedRate?.carrierName}</p>
                      <p className="text-xs text-gray-400">{s.selectedRate?.serviceName}</p>
                    </td>

                    {/* Weight */}
                    <td className="px-3 py-3 text-xs">
                      <p className="text-gray-700">{fmtWeight(s)}</p>
                      {s.billed?.weight && <p className="text-gray-400">{s.billed.weight}</p>}
                    </td>

                    {/* Charge */}
                    <td className="px-3 py-3 text-xs">
                      <p className="font-semibold text-gray-800">${s.payment?.amount?.toFixed(2)} {s.payment?.currency}</p>
                      {hasBilled(s) && typeof s.billed.charge === 'number' && <p className="text-gray-400">{fmtMoney(s.billed.charge, s.billed.currency || s.payment?.currency)}</p>}
                    </td>

                    {/* Shipped To */}
                    <td className="px-3 py-3">
                      <p className="text-gray-700 text-xs truncate max-w-[120px]">
                        {s.recipient?.company || s.recipient?.name}, {s.recipient?.city}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-3 py-3">
                      <StatusCell s={s} />
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        {/* Reprint / refresh */}
                        {hasLabel(s) ? (
                          <button
                            onClick={() => printLabels([s], s._id)}
                            disabled={printing === s._id}
                            title="Download / Reprint Label"
                            className="p-1.5 text-gray-400 hover:text-brand-navy transition-colors rounded hover:bg-gray-100"
                          >
                            {printing === s._id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <RotateCw className="w-3.5 h-3.5" />}
                          </button>
                        ) : (
                          <button title="Track" onClick={() => s.trackingNumber && router.push(`/track?number=${s.trackingNumber}`)}
                            className="p-1.5 text-gray-400 hover:text-brand-navy transition-colors rounded hover:bg-gray-100">
                            <Truck className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Copy tracking link */}
                        {s.trackingNumber && (
                          <button
                            title="Copy tracking link"
                            onClick={() => {
                              navigator.clipboard.writeText(`${window.location.origin}/track?number=${s.trackingNumber}`);
                              toast.success('Tracking link copied!');
                            }}
                            className="p-1.5 text-gray-400 hover:text-brand-navy transition-colors rounded hover:bg-gray-100"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Repeat */}
                        <button
                          onClick={() => handleRepeat(s)}
                          title="Repeat Shipment"
                          className="p-1.5 text-gray-400 hover:text-green-600 transition-colors rounded hover:bg-gray-100"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>

                        {/* Cancel */}
                        {cancellable(s) && (
                          <button
                            onClick={() => handleCancel(s._id)}
                            title="Cancel Shipment"
                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors rounded hover:bg-gray-100"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3 border-t border-gray-100 text-sm">
            <p className="text-xs text-gray-400">
              Showing {(page - 1) * applied.perPage + 1}–{Math.min(page * applied.perPage, pagination.total)} of {pagination.total}
            </p>
            <div className="flex items-center gap-1 flex-wrap overflow-x-auto">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded border border-gray-200 text-gray-500 hover:border-brand-navy hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(7, pagination.pages) }, (_, i) => {
                const pg = Math.max(1, Math.min(page - 3, pagination.pages - 6)) + i;
                return (
                  <button key={pg} onClick={() => setPage(pg)}
                    className={`w-8 h-8 rounded text-xs font-medium transition-all ${pg === page ? 'bg-brand-navy text-white' : 'border border-gray-200 text-gray-500 hover:border-brand-navy hover:text-brand-navy'}`}>
                    {pg}
                  </button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages}
                className="p-1.5 rounded border border-gray-200 text-gray-500 hover:border-brand-navy hover:text-brand-navy disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
