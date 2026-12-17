'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { invoiceApi, shipmentApi } from '@/lib/api';
import { Download, FileDown, FileSpreadsheet, FileText, SearchX } from 'lucide-react';
import toast from 'react-hot-toast';
import { Alert, Button, EmptyState, Field, IconButton, inp, link, LoadingRows, MobileFilters, PageHeader, Pager, Panel, Pill, RowCard, RowCards, Select, Table, Td, Tr } from '../_ui/kit';

// netParcel also offers Unpaid and Partially Paid. Every Pilot Courier booking is paid up front, so those two never
// exist here: an invoice is Paid, or Cancelled when the booking was cancelled and refunded.
const STATUS_OPTS = [
  { val: '', label: 'Any status' },
  { val: 'Paid', label: 'Paid' },
  { val: 'Cancelled', label: 'Cancelled' },
];

// The server caps one page at 500 rows, which is what ALL asks for.
const PER_PAGE_OPTS: { val: number; label: string }[] = [
  { val: 20, label: '20' }, { val: 30, label: '30' }, { val: 40, label: '40' }, { val: 50, label: '50' }, { val: 500, label: 'All' },
];

type Invoice = {
  _id: string; invoiceNumber: string; shipmentNumber: string; orderNumber: number | null;
  invoicedAt: string; dueDate: string; currency: string; total: number; credits: number; balance: number;
  status: 'Paid' | 'Cancelled'; service: string; shipDate: string;
};
type SummaryRow = { currency: string; count: number; total: number; paid: number; cancelled: number; credits: number; balance: number };
type Filters = { dateFrom: string; dateTo: string; invoiceNumber: string; status: string; perPage: number };

const EMPTY_FILTERS: Filters = { dateFrom: '', dateTo: '', invoiceNumber: '', status: '', perPage: 20 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: string) => {
  const dt = new Date(d);
  return `${String(dt.getDate()).padStart(2, '0')}-${MONTHS[dt.getMonth()]}-${String(dt.getFullYear()).slice(-2)}`;
};
const money = (n: number) => `$${(n || 0).toFixed(2)}`;
const statusPill = (s: string) => <Pill tone={s === 'Paid' ? 'green' : 'gray'}>{s}</Pill>;

const csvCell = (v: unknown) => {
  let t = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // a spreadsheet must never read a value as a formula
  return `"${t.replace(/"/g, '""')}"`;
};
const CSV_HEAD = ['Invoice #', 'Invoiced', 'Due Date', 'Currency', 'Total', 'Balance', 'Status', 'Shipment #'];
const csvRow = (i: Invoice) => [i.invoiceNumber, fmtDate(i.invoicedAt), fmtDate(i.dueDate), i.currency, i.total.toFixed(2), i.balance.toFixed(2), i.status, i.shipmentNumber];
const saveCsv = (name: string, rows: Invoice[]) => {
  const text = [CSV_HEAD, ...rows.map(csvRow)].map(r => r.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default function InvoicesPage() {
  const router = useRouter();
  const [form, setForm] = useState<Filters>({ ...EMPTY_FILTERS });
  const [applied, setApplied] = useState<Filters>({ ...EMPTY_FILTERS });
  const [page, setPage] = useState(1);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [summary, setSummary] = useState<SummaryRow[] | null>(null);
  const [exporting, setExporting] = useState(false);
  const seq = useRef(0);

  const params = (f: Filters) => ({
    dateFrom: f.dateFrom || undefined, dateTo: f.dateTo || undefined,
    invoiceNumber: f.invoiceNumber.trim() || undefined, status: f.status || undefined,
    tzOffset: new Date().getTimezoneOffset(),
  });

  const load = useCallback(async (f: Filters, pg: number) => {
    const mine = ++seq.current;
    setLoading(true);
    try {
      const { data } = await invoiceApi.list({ ...params(f), page: pg, limit: f.perPage });
      if (mine !== seq.current) return;
      setInvoices(data.invoices || []);
      setTotal(data.pagination?.total || 0);
      setPages(data.pagination?.pages || 1);
      setPage(pg);
      setLoaded(true);
    } catch (err: any) {
      if (mine === seq.current) toast.error(err?.response?.data?.message || 'Failed to load invoices.');
    } finally { if (mine === seq.current) setLoading(false); }
  }, []);

  // The list opens already loaded, like netParcel's.
  useEffect(() => { load(EMPTY_FILTERS, 1); }, [load]);

  const dateError = (f: Filters) => (f.dateFrom && f.dateTo && f.dateFrom > f.dateTo ? ['The from date must not be after the to date.'] : []);

  const handleSearch = () => {
    const errs = dateError(form);
    setErrors(errs); setSummary(null);
    if (errs.length) return;
    setApplied({ ...form });
    load(form, 1);
  };

  const handleSummary = async () => {
    const errs = [
      ...(!form.dateFrom ? ['Choose a from date for the summary.'] : []),
      ...(!form.dateTo ? ['Choose a to date for the summary.'] : []),
      ...dateError(form),
    ];
    setErrors(errs);
    if (errs.length) { setSummary(null); return; }
    try {
      const { data } = await invoiceApi.list({ ...params(form), page: 1, limit: 1 });
      setSummary(data.summary || []);
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Could not load the summary.'); }
  };

  const handleReset = () => {
    setForm({ ...EMPTY_FILTERS }); setApplied({ ...EMPTY_FILTERS });
    setErrors([]); setSummary(null);
    load(EMPTY_FILTERS, 1);
  };

  const handleDownload = async (i: Invoice) => {
    try {
      const { data } = await shipmentApi.downloadInvoice(i._id);
      const a = document.createElement('a');
      a.href = data.invoice;
      a.download = `invoice-${i.invoiceNumber}.pdf`;
      a.click();
    } catch { toast.error('Invoice not available.'); }
  };

  // Exports every invoice that matches the applied filters, not just the page on screen.
  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await invoiceApi.list({ ...params(applied), page: 1, limit: 500 });
      const rows: Invoice[] = data.invoices || [];
      if (!rows.length) { toast.error('There are no invoices to export.'); return; }
      saveCsv('invoices.csv', rows);
    } catch { toast.error('Could not export the invoices.'); }
    finally { setExporting(false); }
  };

  const anyFilter = !!(applied.dateFrom || applied.dateTo || applied.invoiceNumber.trim() || applied.status);

  return (
    <>
      <PageHeader title="Invoices" description="Shipments are paid when you book, so an invoice is either Paid, or Cancelled if the booking was cancelled and refunded.">
        {total > 0 && <Button icon={Download} onClick={handleExport} busy={exporting}>Export CSV</Button>}
      </PageHeader>

      <Panel>
        <MobileFilters count={[applied.dateFrom || applied.dateTo, applied.invoiceNumber.trim(), applied.status].filter(Boolean).length}>
        <form onSubmit={e => { e.preventDefault(); handleSearch(); }} className="px-5 sm:px-6 py-5 border-b border-slate-200">
          {errors.length > 0 && <Alert className="mb-4">{errors.map(e => <p key={e}>{e}</p>)}</Alert>}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] items-end gap-4">
            <Field label="From date">{a => <input type="date" value={form.dateFrom} onChange={e => setForm(p => ({ ...p, dateFrom: e.target.value }))} className={inp} {...a} />}</Field>
            <Field label="To date">{a => <input type="date" value={form.dateTo} onChange={e => setForm(p => ({ ...p, dateTo: e.target.value }))} className={inp} {...a} />}</Field>
            <Field label="Invoice #">{a => <input value={form.invoiceNumber} maxLength={40} placeholder="NPI..." onChange={e => setForm(p => ({ ...p, invoiceNumber: e.target.value }))} className={inp} {...a} />}</Field>
            <Field label="Status">
              {a => <Select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} {...a}>{STATUS_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}</Select>}
            </Field>
            <Field label="Rows per page">
              {a => <Select value={form.perPage} onChange={e => setForm(p => ({ ...p, perPage: Number(e.target.value) }))} {...a}>{PER_PAGE_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}</Select>}
            </Field>
            <div className="flex gap-2 [&>*]:flex-1 min-[420px]:col-span-2 md:col-span-1">
              <Button type="submit" variant="primary">Search</Button>
              <Button onClick={handleSummary} title="Totals for the chosen dates">Summary</Button>
              <Button variant="ghost" onClick={handleReset}>Reset</Button>
            </div>
          </div>
        </form>
        </MobileFilters>

        {summary && (
          <div className="border-b border-slate-200">
            <h2 className="px-5 sm:px-6 pt-5 pb-3 text-[15px] font-semibold text-slate-900">Summary, {form.dateFrom} to {form.dateTo}</h2>
            {summary.length === 0 ? <p className="px-5 sm:px-6 pb-5 text-sm text-slate-600">No invoices in this period.</p> : (
              <Table minWidth={600} columns={['Currency', ...['Invoices', 'Total invoiced', 'Paid', 'Cancelled', 'Balance'].map(label => ({ label, right: true }))]}>
                {summary.map(r => (
                  <Tr key={r.currency}>
                    <Td strong>{r.currency}</Td>
                    <Td right>{r.count}</Td>
                    <Td right strong>{money(r.total)}</Td>
                    <Td right>{money(r.paid)}</Td>
                    <Td right>{money(r.cancelled)}</Td>
                    <Td right>{money(r.balance)}</Td>
                  </Tr>
                ))}
              </Table>
            )}
          </div>
        )}

        {!loaded && loading ? <LoadingRows /> : invoices.length === 0 ? (
          anyFilter
            ? <EmptyState icon={SearchX} title="No invoices match" action={<Button onClick={handleReset}>Clear filters</Button>}>Try a wider date range or another status.</EmptyState>
            : <EmptyState icon={FileText} title="No invoices yet">An invoice is created each time you book and pay for a shipment.</EmptyState>
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <RowCards>
              {invoices.map(i => (
                <RowCard key={i._id} onOpen={() => router.push(`/account/invoices/${i._id}`)} title={<Link href={`/account/invoices/${i._id}`} className={`${link} font-semibold`}>{i.invoiceNumber}</Link>} subtitle={fmtDate(i.invoicedAt)} badge={statusPill(i.status)}
                  facts={[['Total', `${money(i.total)} ${i.currency}`], ['Balance', money(i.balance)]]}
                  actions={<>
                    <Button icon={FileDown} onClick={() => handleDownload(i)}>PDF</Button>
                    <Button icon={FileSpreadsheet} onClick={() => saveCsv(`invoice-${i.invoiceNumber}.csv`, [i])}>CSV</Button>
                  </>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table minWidth={860} columns={['Invoice #', 'Invoiced', 'Due', 'Status', 'Currency', { label: 'Total', right: true }, { label: 'Balance', right: true }, { label: 'Download', right: true }]}>
                {invoices.map(i => (
                  <Tr key={i._id} onOpen={() => router.push(`/account/invoices/${i._id}`)}>
                    <Td nowrap><Link href={`/account/invoices/${i._id}`} className={link}>{i.invoiceNumber}</Link></Td>
                    <Td nowrap className="tabular-nums">{fmtDate(i.invoicedAt)}</Td>
                    <Td nowrap className="tabular-nums">{fmtDate(i.dueDate)}</Td>
                    <Td>{statusPill(i.status)}</Td>
                    <Td>{i.currency}</Td>
                    <Td right strong>{money(i.total)}</Td>
                    <Td right>{money(i.balance)}</Td>
                    <Td right nowrap>
                      <IconButton label={`Download PDF for ${i.invoiceNumber}`} icon={FileDown} onClick={() => handleDownload(i)} />
                      <IconButton label={`Download CSV for ${i.invoiceNumber}`} icon={FileSpreadsheet} onClick={() => saveCsv(`invoice-${i.invoiceNumber}.csv`, [i])} />
                    </Td>
                  </Tr>
                ))}
              </Table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-slate-200">
              <p className="text-sm text-slate-600">{total} {total === 1 ? 'invoice' : 'invoices'}</p>
              <Pager page={page} pages={pages} busy={loading} onPage={p => load(applied, p)} />
            </div>
          </div>
        )}
      </Panel>
    </>
  );
}
