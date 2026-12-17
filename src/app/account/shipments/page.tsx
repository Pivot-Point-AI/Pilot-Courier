'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { shipmentApi } from '@/lib/api';
import CarrierLogo from '@/components/CarrierLogo';
import { ArrowRight, Check, ChevronDown, CreditCard, Download, Link2, Loader2, Package, Printer, RefreshCw, RotateCcw, Search, SlidersHorizontal, Truck, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { torontoDate } from '@/lib/dates';
import { btn, Button, Checkbox, clickedControl, EmptyState, Field, IconButton, inp, link, LoadingRows, PageHeader, Pager, Panel, Select } from '../_ui/kit';
import { CancelShipmentModal, STATUS_LABEL, StatusPill, cancellable, effectiveStatus, hasLabel } from './_status';

// netParcel's status list. Each entry may cover several of our internal statuses (comma list, handled by the API).
const STATUS_FILTER_OPTIONS = [
  { val: '', label: 'Any status' },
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
  const method = s.pickupDetails?.method;
  let sub: { text: string; red?: boolean } | null = null;
  if (status === 'label_generated' || status === 'pickup_scheduled') {
    sub = method === 'schedule_pickup' ? { text: 'Pick-up scheduled' } : method === 'drop_off' ? { text: 'Drop-off at carrier' } : null;
  } else if (status === 'exception') {
    sub = { text: 'Label not issued yet', red: true };
  }
  return (
    <div>
      <StatusPill status={status} />
      {sub && <p className={`text-[13px] mt-1 ${sub.red ? 'text-red-700' : 'text-slate-600'}`}>{sub.text}</p>}
    </div>
  );
}

// Where a shipment is on its way, for the bar on each phone card. Cancelled, refunded and exception show none.
const STEPS = ['Booked', 'Label ready', 'In transit', 'Delivered'];
const STEP_OF: Record<string, number> = {
  pending_payment: 0, paid: 0, label_pending: 0, label_generated: 1, pickup_scheduled: 1, in_transit: 2, out_for_delivery: 2, delivered: 3,
};
function Progress({ s }: { s: any }) {
  const at = STEP_OF[effectiveStatus(s)];
  if (at === undefined) return null;
  const done = at === STEPS.length - 1;
  return (
    <ol className="mt-4 grid grid-cols-4 gap-1.5" aria-label={`Progress: ${STEPS[at]}`}>
      {STEPS.map((t, i) => (
        <li key={t} aria-current={i === at ? 'step' : undefined}>
          <span className={`block h-1.5 rounded-full ${i <= at ? (done ? 'bg-emerald-600' : 'bg-[#00529B]') : 'bg-slate-200'}`} />
          <span className={`mt-1.5 block text-[11px] leading-tight ${i === at ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>{t}</span>
        </li>
      ))}
    </ol>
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

/** How many filters besides the date range are set (the date range is shown on its own). */
const filterCount = (f: Filters) =>
  [f.status, f.carrier, f.service, f.tracking.trim(), f.reference.trim(), f.shipFromTo.trim(), f.orderFrom.trim() || f.orderTo.trim(), f.includeCancelled].filter(Boolean).length;
const fmtDay = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }) : 'any date');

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
  const [cancelling, setCancelling] = useState<any>(null); // the shipment the cancel question is about
  const [cancelBusy, setCancelBusy] = useState(false);
  // Phones and tablets keep the long filter form folded away until asked for; wide screens always show it.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const handleCancel = async () => {
    setCancelBusy(true);
    try {
      const { data } = await shipmentApi.cancel(cancelling._id, 'Customer requested cancellation');
      setCancelling(null);
      toast.success(`Cancelled. ${data.refundNote}`);
      loadShipments();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Cancellation failed.');
    } finally { setCancelBusy(false); }
  };

  const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-CA', { day: '2-digit', month: 'short', year: '2-digit' });

  const copyLink = (s: any) => {
    navigator.clipboard.writeText(`${window.location.origin}/track?number=${s.trackingNumber}`);
    toast.success('Tracking link copied!');
    setCopiedId(s._id);
    setTimeout(() => setCopiedId(id => (id === s._id ? null : id)), 1800);
  };
  const extraFilters = filterCount(applied);
  const total = pagination?.total ?? shipments.length;
  const shipTo = (s: any) => [s.recipient?.company || s.recipient?.name, s.recipient?.city].filter(Boolean).join(', ');
  const charge = (s: any) => fmtMoney(s.payment?.amount, s.payment?.currency) || '—';
  const billedCharge = (s: any) => (hasBilled(s) && typeof s.billed.charge === 'number' ? fmtMoney(s.billed.charge, s.billed.currency || s.payment?.currency) : '');
  const th = 'px-3 py-3 text-left text-[13px] font-medium text-slate-600 whitespace-nowrap align-bottom';
  const td = 'px-3 py-3.5 align-top';
  const box = 'w-[18px] h-[18px] rounded accent-[#00529B] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2';

  return (
    <>
      <PageHeader title="History & Tracking" description="Find a shipment, print its labels, follow it, or book it again.">
        <Link href="/booking" className={btn('primary')}><Package className="w-4 h-4" aria-hidden /> New shipment</Link>
      </PageHeader>

      {/* ── Search & Filter ── */}
      <Panel title="Search & filter" action={
        <button type="button" onClick={() => setFiltersOpen(o => !o)} aria-expanded={filtersOpen} aria-controls="history-filters"
          className="lg:hidden inline-flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2">
          <SlidersHorizontal className="w-4 h-4" aria-hidden />
          {filtersOpen ? 'Hide filters' : 'Filters'}
          {extraFilters > 0 && <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-[#00529B] text-white text-xs font-semibold inline-flex items-center justify-center tabular-nums" aria-label={`${extraFilters} on`}>{extraFilters}</span>}
          <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform motion-reduce:transition-none ${filtersOpen ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      }>
        {!filtersOpen && (
          <button type="button" onClick={() => setFiltersOpen(true)} className="lg:hidden w-full flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 text-left text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <span>
              Showing <span className="font-medium text-slate-900">{fmtDay(applied.dateFrom)} to {fmtDay(applied.dateTo)}</span>
              {extraFilters > 0 && <>, plus {extraFilters} {extraFilters === 1 ? 'filter' : 'filters'}</>}
            </span>
            <span className="font-semibold text-[#00529B] whitespace-nowrap">Change</span>
          </button>
        )}
        <form id="history-filters" className={filtersOpen ? '' : 'hidden lg:block'}
          onSubmit={e => { e.preventDefault(); handleSearch(); if (window.matchMedia('(max-width: 1023px)').matches) setFiltersOpen(false); }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4 px-5 sm:px-6 py-5">
            <Field label="From date">{a => <input type="date" className={inp} value={draft.dateFrom} onChange={e => setField('dateFrom', e.target.value)} {...a} />}</Field>
            <Field label="To date">{a => <input type="date" className={inp} value={draft.dateTo} onChange={e => setField('dateTo', e.target.value)} {...a} />}</Field>
            <Field label="Order status">
              {a => <Select value={draft.status} onChange={e => setField('status', e.target.value)} {...a}>{STATUS_FILTER_OPTIONS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}</Select>}
            </Field>
            <Field label="Carrier">
              {a => (
                <Select value={draft.carrier} onChange={e => setField('carrier', e.target.value)} {...a}>
                  <option value="">Any carrier</option>
                  {CARRIER_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </Select>
              )}
            </Field>

            <Field label="Service">
              {a => (
                <Select value={draft.service} onChange={e => setField('service', e.target.value)} {...a}>
                  <option value="">Any service</option>
                  {[...new Set([...(draft.service ? [draft.service] : []), ...services])].map(n => <option key={n} value={n}>{n}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Tracking #">{a => <input className={inp} value={draft.tracking} onChange={e => setField('tracking', e.target.value)} maxLength={100} {...a} />}</Field>
            <Field label="Reference">{a => <input className={inp} value={draft.reference} onChange={e => setField('reference', e.target.value)} maxLength={100} {...a} />}</Field>
            <Field label="Shipped from / to">
              {a => <input className={inp} value={draft.shipFromTo} onChange={e => setField('shipFromTo', e.target.value)} maxLength={100} placeholder="Name, city or postal code" {...a} />}
            </Field>

            <Field label="Order ID">
              {a => (
                <div className="flex items-center gap-2">
                  <input className={inp} inputMode="numeric" value={draft.orderFrom} onChange={e => setField('orderFrom', e.target.value)} maxLength={20} {...a} aria-label="Order ID from" />
                  <span className="text-sm text-slate-600">to</span>
                  <input className={inp} inputMode="numeric" value={draft.orderTo} onChange={e => setField('orderTo', e.target.value)} maxLength={20} aria-label="Order ID to" />
                </div>
              )}
            </Field>
            <Field label="Sort by">
              {a => (
                <div className="flex gap-2">
                  <Select className="flex-1 min-w-0" value={draft.sortBy} onChange={e => setField('sortBy', e.target.value as Filters['sortBy'])} {...a}>
                    <option value="order">Order #</option>
                    <option value="date">Shipment date</option>
                  </Select>
                  <Select className="w-[92px] flex-shrink-0" value={draft.sortDir} onChange={e => setField('sortDir', e.target.value as Filters['sortDir'])} aria-label="Sort direction">
                    <option value="asc">Asc</option>
                    <option value="desc">Desc</option>
                  </Select>
                </div>
              )}
            </Field>
            <Field label="Results per page">
              {a => <Select value={draft.perPage} onChange={e => setField('perPage', Number(e.target.value))} {...a}>{PER_PAGE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}</Select>}
            </Field>
            <div className="flex items-end sm:h-full sm:pb-1.5">
              <Checkbox label="Include cancelled shipments" checked={draft.includeCancelled} onChange={e => setField('includeCancelled', e.target.checked)} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 sm:justify-end px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 [&>*]:flex-1 sm:[&>*]:flex-initial">
            <Button variant="ghost" onClick={handleReset}>Reset</Button>
            <Button icon={Download} onClick={handleSaveList} title="Download the shipments shown below as a CSV file">Save list</Button>
            <Button type="submit" variant="primary" icon={Search}>Search</Button>
          </div>
        </form>
      </Panel>

      {/* ── Results ── */}
      <Panel className="mt-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="text-base font-semibold text-slate-900" aria-live="polite">{loading ? 'Loading shipments' : `${total} ${total === 1 ? 'shipment' : 'shipments'}`}</h2>
              <span className="flex items-baseline gap-4 text-sm">
                <button type="button" onClick={selectAll} className={link}>Select all</button>
                <button type="button" onClick={clearAll} className={link}>Clear all</button>
                {selected.size > 0 && <span className="text-slate-600 tabular-nums">{selected.size} selected</span>}
              </span>
            </div>
            <span className="lg:hidden -mr-2 -mt-1.5"><IconButton label="Refresh" icon={RefreshCw} onClick={loadShipments} /></span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4">
            <label className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2 text-sm text-slate-600">
              Label copies
              <Select className="sm:w-[76px]" value={labelCopies} onChange={e => setLabelCopies(e.target.value)} aria-label="Shipping label copies">{COPY_OPTIONS.map(n => <option key={n}>{n}</option>)}</Select>
            </label>
            <label className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2 text-sm text-slate-600">
              Customs copies
              <Select className="sm:w-[76px]" value={customsCopies} onChange={e => setCustomsCopies(e.target.value)} aria-label="Customs label copies">{COPY_OPTIONS.map(n => <option key={n}>{n}</option>)}</Select>
            </label>
            <span className="col-span-2 flex items-center gap-1.5">
              <Button className="flex-1 sm:flex-initial" icon={Printer} onClick={handlePrintSelected} busy={printing === 'bulk'}>Print label</Button>
              <span className="hidden lg:inline-flex"><IconButton label="Refresh" icon={RefreshCw} onClick={loadShipments} /></span>
            </span>
          </div>
        </div>

        {loading ? <LoadingRows rows={6} /> : shipments.length === 0 ? (
          <EmptyState icon={Package} title="No shipments found" action={<Button onClick={handleReset}>Reset filters</Button>}>
            Nothing matches these filters. Try a wider date range or fewer filters.
          </EmptyState>
        ) : (
          <>
            {/* Phones and tablets: one card per shipment. The whole card opens the shipment; its controls sit above that link. */}
            <ul className="lg:hidden divide-y divide-slate-200">
              {shipments.map((s: any) => {
                const on = selected.has(s._id);
                return (
                <li key={s._id} className={`relative px-4 sm:px-6 py-4 transition-colors ${on ? 'bg-sky-50' : 'active:bg-slate-50'}`}>
                  <div className="flex items-start gap-3">
                    <input type="checkbox" checked={on} onChange={() => toggleSelect(s._id)} aria-label={`Select ${s.shipmentNumber}`} className={`${box} relative z-10 mt-2.5 flex-shrink-0`} />
                    <CarrierLogo carrier={s.selectedRate?.carrierName || ''} service={s.selectedRate?.serviceName || ''} className="w-12 h-9 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <Link href={`/account/shipments/${s._id}`}
                        className="text-[15px] font-semibold text-slate-900 hover:text-[#00529B] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[#00529B]">
                        {s.shipmentNumber}
                      </Link>
                      <p className="text-[13px] text-slate-600 line-clamp-2">{fmtDate(s.createdAt)} · {s.selectedRate?.serviceName || s.selectedRate?.carrierName || 'Carrier TBD'}</p>
                    </div>
                    <div className="text-right flex-shrink-0"><StatusCell s={s} /></div>
                  </div>

                  <p className="mt-3 flex items-center gap-2 text-sm min-w-0">
                    <span className="text-slate-600 truncate">{s.shipper?.city || 'Origin'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" aria-label="to" />
                    <span className="font-medium text-slate-900 truncate">{shipTo(s)}</span>
                  </p>

                  <Progress s={s} />

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 rounded-lg bg-slate-50 px-3.5 py-3 text-sm">
                    <div><dt className="text-[13px] text-slate-600">Weight</dt><dd className="text-slate-900 tabular-nums">{fmtWeight(s)}{s.billed?.weight && <span className="block text-slate-600">Billed {s.billed.weight}</span>}</dd></div>
                    <div><dt className="text-[13px] text-slate-600">Total charge</dt><dd className="font-semibold text-slate-900 tabular-nums">{charge(s)}{billedCharge(s) && <span className="block font-normal text-slate-600">Billed {billedCharge(s)}</span>}</dd></div>
                  </dl>

                  {s.trackingNumber && (
                    <div className="relative z-10 mt-3 flex items-center justify-between gap-2">
                      <p className="min-w-0 text-sm"><span className="text-[13px] text-slate-600">Tracking </span>
                        <Link href={`/track?number=${s.trackingNumber}`} className={`break-all tabular-nums ${link} !font-normal`}>{s.trackingNumber}</Link>
                      </p>
                      <IconButton label={copiedId === s._id ? 'Tracking link copied' : 'Copy tracking link'} icon={copiedId === s._id ? Check : Link2} onClick={() => copyLink(s)} />
                    </div>
                  )}

                  <div className="relative z-10 mt-3 flex flex-wrap gap-2 [&>*]:flex-1 sm:[&>*]:flex-initial">
                    {hasLabel(s)
                      ? <Button className="!px-3" icon={Printer} busy={printing === s._id} onClick={() => printLabels([s], s._id)}>Label</Button>
                      : <Button className="!px-3" icon={Truck} onClick={() => s.trackingNumber && router.push(`/track?number=${s.trackingNumber}`)}>Track</Button>}
                    {s.status === 'pending_payment' && <Button variant="primary" className="!px-3" icon={CreditCard} onClick={() => router.push(`/account/shipments/${s._id}/pay`)}>Pay now</Button>}
                    <Button className="!px-3" icon={RotateCcw} onClick={() => handleRepeat(s)}>Repeat</Button>
                    {cancellable(s) && <Button className="!px-3 hover:!text-red-700 hover:!border-red-300" icon={XCircle} onClick={() => setCancelling(s)}>Cancel</Button>}
                  </div>
                </li>
                );
              })}
            </ul>

            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full min-w-[1180px] text-sm text-slate-700">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="w-12 pl-6 pr-1"><span className="sr-only">Select</span></th>
                    <th scope="col" className={th}>Ship date</th>
                    <th scope="col" className={th}>Order #</th>
                    <th scope="col" className={th}>Tracking #</th>
                    <th scope="col" className={th}>Service &amp; carrier</th>
                    <th scope="col" className={`${th} !text-right`}>Quoted weight<span className="block font-normal">Billed weight</span></th>
                    <th scope="col" className={`${th} !text-right`}>Quoted charge<span className="block font-normal">Billed charge</span></th>
                    <th scope="col" className={th}>Shipped to</th>
                    <th scope="col" className={th}>Status</th>
                    <th scope="col" className={`${th} pr-6`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shipments.map((s: any) => (
                    <tr key={s._id} onClick={e => { if (!clickedControl(e)) router.push(`/account/shipments/${s._id}`); }}
                      className={`cursor-pointer transition-colors ${selected.has(s._id) ? 'bg-sky-50' : 'hover:bg-slate-50'}`}>
                      <td className="pl-6 pr-1 py-3.5 align-top">
                        <input type="checkbox" checked={selected.has(s._id)} onChange={() => toggleSelect(s._id)} aria-label={`Select ${s.shipmentNumber}`} className={box} />
                      </td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(s.createdAt)}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        <Link href={`/account/shipments/${s._id}`} className={link}>{s.shipmentNumber}</Link>
                        {s.netparcelOrderId && <p className="text-[13px] text-slate-600 tabular-nums">{s.netparcelOrderId}</p>}
                      </td>
                      <td className={`${td} whitespace-nowrap`}>
                        {s.trackingNumber ? (
                          <Link href={`/track?number=${s.trackingNumber}`} title={s.trackingNumber} className={`tabular-nums ${link} !font-normal`}>
                            {s.trackingNumber.length > 14 ? s.trackingNumber.slice(0, 14) + '…' : s.trackingNumber}
                          </Link>
                        ) : '—'}
                      </td>
                      <td className={td}>
                        <p className="font-medium text-slate-900">{s.selectedRate?.carrierName}</p>
                        <p className="text-[13px] text-slate-600">{s.selectedRate?.serviceName}</p>
                      </td>
                      <td className={`${td} text-right whitespace-nowrap tabular-nums`}>
                        {fmtWeight(s)}
                        {s.billed?.weight && <p className="text-[13px] text-slate-600">{s.billed.weight}</p>}
                      </td>
                      <td className={`${td} text-right whitespace-nowrap tabular-nums`}>
                        <p className="font-medium text-slate-900">{charge(s)}</p>
                        {billedCharge(s) && <p className="text-[13px] text-slate-600">{billedCharge(s)}</p>}
                      </td>
                      <td className={td}><p className="max-w-[160px] truncate" title={shipTo(s)}>{shipTo(s)}</p></td>
                      <td className={`${td} whitespace-nowrap`}><StatusCell s={s} /></td>
                      <td className="pl-1.5 pr-4 py-2 align-top whitespace-nowrap">
                        {hasLabel(s)
                          ? <IconButton label="Download or reprint label" icon={Printer} busy={printing === s._id} onClick={() => printLabels([s], s._id)} />
                          : <IconButton label="Track" icon={Truck} onClick={() => s.trackingNumber && router.push(`/track?number=${s.trackingNumber}`)} />}
                        {s.trackingNumber && <IconButton label={copiedId === s._id ? 'Tracking link copied' : 'Copy tracking link'} icon={copiedId === s._id ? Check : Link2} onClick={() => copyLink(s)} />}
                        {s.status === 'pending_payment' && <IconButton label="Pay now" icon={CreditCard} onClick={() => router.push(`/account/shipments/${s._id}/pay`)} />}
                        <IconButton label="Repeat shipment" icon={RotateCcw} onClick={() => handleRepeat(s)} />
                        {cancellable(s) && <IconButton label="Cancel shipment" icon={XCircle} danger onClick={() => setCancelling(s)} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {pagination && pagination.pages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-slate-200">
            <p className="text-sm text-slate-600 tabular-nums">{(page - 1) * applied.perPage + 1} to {Math.min(page * applied.perPage, pagination.total)} of {pagination.total}</p>
            <Pager numbered page={page} pages={pagination.pages} onPage={setPage} />
          </div>
        )}
      </Panel>

      {/* While shipments are chosen, printing stays one tap away wherever the list is scrolled. */}
      {selected.size > 0 && (
        <>
          <div className="h-20" aria-hidden />
          <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 pointer-events-none">
            <div role="region" aria-label="Selected shipments"
              className="pointer-events-auto flex items-center gap-1.5 sm:gap-3 rounded-xl bg-slate-900 text-white pl-4 pr-2 py-2 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.55)] animate-modal-in motion-reduce:animate-none">
              <span className="text-sm font-medium tabular-nums whitespace-nowrap">{selected.size} selected</span>
              <span className="hidden sm:inline text-[13px] text-slate-300 whitespace-nowrap tabular-nums">{labelCopies} label, {customsCopies} customs {customsCopies === '01' ? 'copy' : 'copies'}</span>
              <button type="button" onClick={clearAll} className="h-9 px-3 rounded-lg text-sm text-slate-200 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Clear</button>
              <button type="button" onClick={handlePrintSelected} disabled={printing === 'bulk'}
                className="h-9 px-4 rounded-lg bg-white text-slate-900 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap hover:bg-slate-100 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">
                {printing === 'bulk' ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : <Printer className="w-4 h-4" aria-hidden />} Print labels
              </button>
            </div>
          </div>
        </>
      )}

      {cancelling && <CancelShipmentModal number={cancelling.shipmentNumber} busy={cancelBusy} onConfirm={handleCancel} onClose={() => setCancelling(null)} />}
    </>
  );
}
