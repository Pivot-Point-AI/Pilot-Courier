'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { invoiceApi, shipmentApi } from '@/lib/api';
import { Loader2, ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const inp = 'border border-gray-300 rounded px-2.5 py-1.5 text-sm text-gray-800 focus:outline-none focus:border-[#00529B] bg-white';

// netParcel also offers Unpaid and Partially Paid. Every Pilot Courier booking is paid up front, so those two never
// exist here: an invoice is Paid, or Cancelled when the booking was cancelled and refunded.
const STATUS_OPTS = [
  { val: '', label: 'Choose status' },
  { val: 'Paid', label: 'Paid' },
  { val: 'Cancelled', label: 'Cancelled' },
];

// The server caps one page at 500 rows, which is what ALL asks for.
const PER_PAGE_OPTS: { val: number; label: string }[] = [
  { val: 20, label: '20' }, { val: 30, label: '30' }, { val: 40, label: '40' }, { val: 50, label: '50' }, { val: 500, label: 'ALL' },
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
const statusClass = (s: string) => (s === 'Paid' ? 'text-green-700' : 'text-gray-500');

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

  const dateError = (f: Filters) => (f.dateFrom && f.dateTo && f.dateFrom > f.dateTo ? ['From Date must not be after To Date.'] : []);

  const handleSearch = () => {
    const errs = dateError(form);
    setErrors(errs); setSummary(null);
    if (errs.length) return;
    setApplied({ ...form });
    load(form, 1);
  };

  const handleSummary = async () => {
    const errs = [
      ...(!form.dateFrom ? ['From Date should not be blank.'] : []),
      ...(!form.dateTo ? ['To Date should not be blank.'] : []),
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

  const Pager = () => (pages > 1 ? (
    <div className="flex items-center gap-2 text-xs text-gray-500">
      <span>{page} of {pages}</span>
      <button onClick={() => load(applied, Math.max(1, page - 1))} disabled={page === 1 || loading} aria-label="Previous page"
        className="p-1 border border-gray-300 rounded hover:border-[#00529B] disabled:opacity-40 transition-all">
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => load(applied, Math.min(pages, page + 1))} disabled={page === pages || loading} aria-label="Next page"
        className="p-1 border border-gray-300 rounded hover:border-[#00529B] disabled:opacity-40 transition-all">
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  ) : null);

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">Invoices</h2>
      </div>

      {errors.length > 0 && (
        <div className="mx-6 mt-4 rounded bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">
          <p className="font-semibold mb-1">Please check following errors.</p>
          <ul className="list-disc pl-5 space-y-0.5">{errors.map(e => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      {/* Filter bar */}
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-3">
          <div className="w-full sm:w-auto">
            <label htmlFor="inv-from" className="block text-xs text-gray-500 mb-1">From Date</label>
            <input id="inv-from" type="date" value={form.dateFrom} onChange={e => setForm(p => ({ ...p, dateFrom: e.target.value }))} className={`${inp} w-full sm:w-auto`} />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="inv-to" className="block text-xs text-gray-500 mb-1">To Date</label>
            <input id="inv-to" type="date" value={form.dateTo} onChange={e => setForm(p => ({ ...p, dateTo: e.target.value }))} className={`${inp} w-full sm:w-auto`} />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="inv-num" className="block text-xs text-gray-500 mb-1">Invoice Number</label>
            <input id="inv-num" type="text" value={form.invoiceNumber} maxLength={40}
              onChange={e => setForm(p => ({ ...p, invoiceNumber: e.target.value }))}
              onKeyDown={e => { if (e.key === 'Enter') handleSearch(); }}
              placeholder="NPI..." className={`${inp} w-full sm:w-36`} />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="inv-status" className="block text-xs text-gray-500 mb-1">Payment Status</label>
            <select id="inv-status" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className={`${inp} w-full sm:w-auto`}>
              {STATUS_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
            </select>
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="inv-per" className="block text-xs text-gray-500 mb-1">Results Per Page</label>
            <select id="inv-per" value={form.perPage} onChange={e => setForm(p => ({ ...p, perPage: Number(e.target.value) }))} className={`${inp} w-full sm:w-auto`}>
              {PER_PAGE_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2 pb-0.5 w-full sm:w-auto">
            <button onClick={handleSearch}
              className="px-5 py-1.5 text-sm border border-gray-300 rounded text-gray-600 hover:border-[#00529B] hover:text-[#00529B] transition-all bg-white flex-1 sm:flex-initial">
              Search
            </button>
            <button onClick={handleSummary}
              className="px-5 py-1.5 text-sm border border-gray-300 rounded text-gray-600 hover:border-[#00529B] hover:text-[#00529B] transition-all bg-white flex-1 sm:flex-initial">
              Summary
            </button>
            <button onClick={handleReset}
              className="px-5 py-1.5 text-sm border border-gray-300 rounded text-gray-600 hover:border-gray-400 transition-all bg-white flex-1 sm:flex-initial">
              Reset
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Every shipment is paid when you book it, so invoices are issued as Paid, or Cancelled if the booking was cancelled and refunded.
        </p>
      </div>

      {/* Summary panel */}
      {summary && (
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/60">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Summary ({form.dateFrom} to {form.dateTo})</h3>
          {summary.length === 0 ? (
            <p className="text-sm text-gray-500">No invoices in this period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    {['Currency', 'Invoices', 'Total Invoiced', 'Paid', 'Cancelled', 'Balance'].map(h => (
                      <th key={h} className="text-left px-4 py-2 text-xs font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summary.map(r => (
                    <tr key={r.currency}>
                      <td className="px-4 py-2 text-xs text-gray-600">{r.currency}</td>
                      <td className="px-4 py-2 text-xs text-gray-600">{r.count}</td>
                      <td className="px-4 py-2 text-xs font-semibold text-gray-800">{money(r.total)}</td>
                      <td className="px-4 py-2 text-xs text-gray-600">{money(r.paid)}</td>
                      <td className="px-4 py-2 text-xs text-gray-600">{money(r.cancelled)}</td>
                      <td className="px-4 py-2 text-xs text-gray-600">{money(r.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {!loaded && loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-[#00529B]" /></div>
      ) : (
        <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-700">
              <span className="text-[#00529B] font-bold mr-1">{total}</span> Invoices
            </p>
            <div className="flex items-center gap-4">
              {total > 0 && (
                <button onClick={handleExport} disabled={exporting}
                  className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-[#00529B] disabled:opacity-50">
                  {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />} Export CSV
                </button>
              )}
              <Pager />
            </div>
          </div>

          {invoices.length === 0 ? (
            <div className="px-6 py-10 text-sm text-gray-400">No invoices found for the selected filters.</div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="md:hidden p-3 space-y-3 bg-gray-50">
                {invoices.map(i => (
                  <div key={i._id} className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                    <div className="flex items-center gap-3 px-4 pt-4">
                      <div className="w-10 h-10 rounded-xl bg-[#00529B] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0 shadow-sm">INV</div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/account/invoices/${i._id}`} className="font-mono text-[13px] font-bold text-[#c0392b] hover:underline truncate block">{i.invoiceNumber}</Link>
                        <p className="text-[11px] text-gray-400">{fmtDate(i.invoicedAt)}</p>
                      </div>
                      <span className={`text-xs font-medium ${statusClass(i.status)}`}>{i.status}</span>
                    </div>
                    <div className="px-4 pt-3 pb-4 text-xs">
                      <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
                        <div>
                          <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Balance</p>
                          <p className="font-medium text-gray-700">{money(i.balance)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Total</p>
                          <p className="font-bold text-[#00529B] text-base leading-tight">{money(i.total)} <span className="text-[10px] font-normal text-gray-400">{i.currency}</span></p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 border-t border-gray-100 divide-x divide-gray-100 bg-gray-50/60">
                      <button onClick={() => handleDownload(i)}
                        className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-[#00529B] transition-colors">
                        <Download className="w-4 h-4" /> PDF
                      </button>
                      <button onClick={() => saveCsv(`invoice-${i.invoiceNumber}.csv`, [i])}
                        className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-[#00529B] transition-colors">
                        <Download className="w-4 h-4" /> CSV
                      </button>
                      <Link href={`/account/invoices/${i._id}`}
                        className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-[#00529B] transition-colors">
                        <FileText className="w-4 h-4" /> View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm min-w-[800px]">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Invoice #', 'Invoiced', 'Due Date', 'Currency', 'Total', 'Balance', 'Status', 'Invoice Attachments'].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {invoices.map(i => (
                      <tr key={i._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <Link href={`/account/invoices/${i._id}`} className="text-[#c0392b] hover:underline font-medium text-xs">{i.invoiceNumber}</Link>
                        </td>
                        <td className="px-5 py-3 text-xs text-gray-600">{fmtDate(i.invoicedAt)}</td>
                        <td className="px-5 py-3 text-xs text-gray-600">{fmtDate(i.dueDate)}</td>
                        <td className="px-5 py-3 text-xs text-gray-600">{i.currency}</td>
                        <td className="px-5 py-3 text-xs font-semibold text-gray-800">{money(i.total)}</td>
                        <td className="px-5 py-3 text-xs text-gray-600">{money(i.balance)}</td>
                        <td className="px-5 py-3"><span className={`text-xs font-medium ${statusClass(i.status)}`}>{i.status}</span></td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => handleDownload(i)} title="Download PDF" aria-label={`Download PDF for ${i.invoiceNumber}`}
                              className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity">
                              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                                <rect width="24" height="24" rx="3" fill="#E74C3C" />
                                <text x="12" y="16" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">PDF</text>
                              </svg>
                            </button>
                            <button onClick={() => saveCsv(`invoice-${i.invoiceNumber}.csv`, [i])} title="Download CSV" aria-label={`Download CSV for ${i.invoiceNumber}`}
                              className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity">
                              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                                <rect width="24" height="24" rx="3" fill="#2980B9" />
                                <text x="12" y="16" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">CSV</text>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {pages > 1 && (
                <div className="flex items-center justify-end px-6 py-3 border-t border-gray-100"><Pager /></div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
