'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { paymentApi } from '@/lib/api';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const inp = 'border border-gray-300 rounded-sm px-2.5 py-2 text-sm text-gray-800 focus:outline-none focus:border-[#00529B] bg-white';
const lbl = 'block text-sm text-gray-600 mb-1';
const PER_PAGE = ['20', '30', '40', '50', 'ALL'];

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const defaultFrom = () => { const d = new Date(); d.setDate(d.getDate() - 15); return isoDay(d); };

type Tx = { type: 'shipment' | 'invoice'; id: string; reference: string; shipmentNumber: string; date: string; method?: string; amount: number; currency: string; status: string; cardBrand?: string; cardLast4?: string; cardExpMonth?: number; cardExpYear?: number };

const methodName = (m?: string) => (m === 'stripe' ? 'Stripe' : m === 'paypal' ? 'PayPal' : m ? m : '');
const cardText = (r: Tx) => (r.cardLast4 ? `${r.cardBrand ? r.cardBrand.charAt(0).toUpperCase() + r.cardBrand.slice(1) + ' ' : ''}\u2022\u2022\u2022\u2022 ${r.cardLast4}` : '');
const expText = (r: Tx) => (r.cardExpMonth && r.cardExpYear ? `${String(r.cardExpMonth).padStart(2, '0')} / ${r.cardExpYear}` : '');

export default function PaymentHistoryPage() {
  const [from, setFrom] = useState(defaultFrom());
  const [to, setTo] = useState(isoDay(new Date()));
  const [chargeFor, setChargeFor] = useState('all');
  const [q, setQ] = useState('');
  const [perPage, setPerPage] = useState('20');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Tx[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const run = useCallback(async (pg: number, f = from, t = to, c = chargeFor, query = q, pp = perPage) => {
    setLoading(true);
    try {
      const { data } = await paymentApi.history({ from: f || undefined, to: t || undefined, chargeFor: c, q: query || undefined, limit: pp === 'ALL' ? 'all' : pp, page: pg });
      setRows(data.transactions || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
      setPage(pg);
      setSearched(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not load payment history.');
    } finally {
      setLoading(false);
    }
  }, [from, to, chargeFor, q, perPage]);

  useEffect(() => { run(1); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const reset = () => {
    const f = defaultFrom(); const t = isoDay(new Date());
    setFrom(f); setTo(t); setChargeFor('all'); setQ(''); setPerPage('20');
    run(1, f, t, 'all', '', '20');
  };

  return (
    <div className="bg-white border border-gray-200 px-6 py-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <h1 className="text-xl text-gray-800">Credit Card Transactions</h1>
        <Link href="/account/payment" className="text-sm text-[#00529B] hover:underline">Back to Account / Payment</Link>
      </div>

      <form onSubmit={e => { e.preventDefault(); run(1); }} className="flex flex-wrap items-end gap-4 py-6 border-b border-dashed border-gray-200">
        <div><label className={lbl}>From Date</label><input type="date" className={inp} value={from} onChange={e => setFrom(e.target.value)} /></div>
        <div><label className={lbl}>To Date</label><input type="date" className={inp} value={to} onChange={e => setTo(e.target.value)} /></div>
        <div>
          <label className={lbl}>Charge For</label>
          <select className={`${inp} w-44`} value={chargeFor} onChange={e => setChargeFor(e.target.value)}>
            <option value="all">All</option>
            <option value="shipment">Shipment</option>
            <option value="invoice">Invoice</option>
          </select>
        </div>
        <div>
          <label className={lbl}>{chargeFor === 'invoice' ? 'Invoice #' : chargeFor === 'shipment' ? 'Shipment #' : 'Shipment / Invoice #'}</label>
          <input className={`${inp} w-40`} value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div>
          <label className={lbl}>Results Per Page</label>
          <select className={`${inp} w-32`} value={perPage} onChange={e => setPerPage(e.target.value)}>
            {PER_PAGE.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div className="flex gap-2 ml-auto">
          <button type="submit" disabled={loading} className="px-5 py-2 text-sm rounded-sm bg-gray-200 text-gray-700 hover:bg-gray-300 flex items-center gap-2">
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Search
          </button>
          <button type="button" onClick={reset} className="px-5 py-2 text-sm rounded-sm bg-gray-200 text-gray-700 hover:bg-gray-300">Reset</button>
        </div>
      </form>

      <div className="pt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-600 border-b border-gray-200">
              <th className="py-2 pr-4 font-semibold">Date</th>
              <th className="py-2 pr-4 font-semibold">Charge For</th>
              <th className="py-2 pr-4 font-semibold">Reference</th>
              <th className="py-2 pr-4 font-semibold">Shipment</th>
              <th className="py-2 pr-4 font-semibold">Method</th>
              <th className="py-2 pr-4 font-semibold">Card</th>
              <th className="py-2 pr-4 font-semibold">Expiry</th>
              <th className="py-2 pr-4 font-semibold text-right">Amount</th>
              <th className="py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={`${r.type}-${r.id}`} className="border-b border-gray-100 text-gray-700">
                <td className="py-2.5 pr-4 whitespace-nowrap">{new Date(r.date).toLocaleDateString('en-CA')}</td>
                <td className="py-2.5 pr-4 capitalize">{r.type}</td>
                <td className="py-2.5 pr-4 font-mono text-xs">{r.reference}</td>
                <td className="py-2.5 pr-4 font-mono text-xs">{r.shipmentNumber}</td>
                <td className="py-2.5 pr-4">{methodName(r.method)}</td>
                <td className="py-2.5 pr-4 whitespace-nowrap">{cardText(r)}</td>
                <td className="py-2.5 pr-4 whitespace-nowrap">{expText(r)}</td>
                <td className="py-2.5 pr-4 text-right whitespace-nowrap">{r.currency} {r.amount.toFixed(2)}</td>
                <td className="py-2.5">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {searched && !loading && rows.length === 0 && <p className="text-sm text-gray-400 py-8 text-center">No transactions found for these filters.</p>}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between pt-4 text-sm text-gray-500">
          <span>{total} transactions</span>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1 || loading} onClick={() => run(page - 1)} className="p-1.5 border border-gray-300 rounded-sm disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
            <span>Page {page} of {pages}</span>
            <button disabled={page >= pages || loading} onClick={() => run(page + 1)} className="p-1.5 border border-gray-300 rounded-sm disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
