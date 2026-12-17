'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { paymentApi } from '@/lib/api';
import { ChevronLeft, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, EmptyState, Field, inp, link, LoadingRows, MobileFilters, PageHeader, Pager, Panel, RowCard, RowCards, Select, Table, Td, Tr } from '../../_ui/kit';
import { PaymentStatus, cardText, expText, methodName, txAmount, txDate, type Tx } from '../_lib';

const PER_PAGE = ['20', '30', '40', '50', 'ALL'];

const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const defaultFrom = () => { const d = new Date(); d.setDate(d.getDate() - 15); return isoDay(d); };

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
    <>
      <Link href="/account/payment" className={`inline-flex items-center gap-1 mb-4 text-sm ${link}`}><ChevronLeft className="w-4 h-4" aria-hidden /> Account / Payment</Link>
      <PageHeader title="Payment history" description="Card and PayPal charges for your shipments and invoices. The list starts with the last 15 days." />

      <Panel>
        <MobileFilters count={[chargeFor !== 'all', q.trim()].filter(Boolean).length} summary={<>Showing <span className="font-medium text-slate-900">{from ? txDate(`${from}T12:00:00`) : 'any date'} to {to ? txDate(`${to}T12:00:00`) : 'today'}</span></>}>
        <form onSubmit={e => { e.preventDefault(); run(1); }} className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] items-end gap-4 px-5 sm:px-6 py-5 border-b border-slate-200">
          <Field label="From date">{a => <input type="date" className={inp} value={from} onChange={e => setFrom(e.target.value)} {...a} />}</Field>
          <Field label="To date">{a => <input type="date" className={inp} value={to} onChange={e => setTo(e.target.value)} {...a} />}</Field>
          <Field label="Charge for">
            {a => (
              <Select value={chargeFor} onChange={e => setChargeFor(e.target.value)} {...a}>
                <option value="all">All</option>
                <option value="shipment">Shipment</option>
                <option value="invoice">Invoice</option>
              </Select>
            )}
          </Field>
          <Field label={chargeFor === 'invoice' ? 'Invoice #' : chargeFor === 'shipment' ? 'Shipment #' : 'Shipment or invoice #'}>
            {a => <input className={inp} value={q} onChange={e => setQ(e.target.value)} {...a} />}
          </Field>
          <Field label="Rows per page">
            {a => <Select value={perPage} onChange={e => setPerPage(e.target.value)} {...a}>{PER_PAGE.map(p => <option key={p} value={p}>{p === 'ALL' ? 'All' : p}</option>)}</Select>}
          </Field>
          <div className="flex gap-2 [&>*]:flex-1">
            <Button type="submit" variant="primary" busy={loading && searched}>Search</Button>
            <Button variant="ghost" onClick={reset}>Reset</Button>
          </div>
        </form>
        </MobileFilters>

        {!searched ? (loading ? <LoadingRows /> : <p className="px-6 py-8 text-sm text-slate-600">Your payments could not be loaded. Press Search to try again.</p>) : rows.length === 0 ? (
          <EmptyState icon={Receipt} title="No payments found">Try an earlier start date, or clear the shipment or invoice number.</EmptyState>
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <RowCards>
              {rows.map(r => (
                <RowCard key={`${r.type}-${r.id}`} title={txAmount(r)} subtitle={r.reference} badge={<PaymentStatus status={r.status} />}
                  facts={[['Date', txDate(r.date)], ['Charge for', r.type === 'invoice' ? 'Invoice' : 'Shipment'], ['Paid with', cardText(r) || methodName(r.method)], ['Shipment', r.shipmentNumber]]} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table minWidth={920} columns={['Date', 'Charge for', 'Reference', 'Shipment', 'Method', 'Card', 'Expiry', 'Status', { label: 'Amount', right: true }]}>
                {rows.map(r => (
                  <Tr key={`${r.type}-${r.id}`}>
                    <Td nowrap>{txDate(r.date)}</Td>
                    <Td>{r.type === 'invoice' ? 'Invoice' : 'Shipment'}</Td>
                    <Td strong nowrap>{r.reference}</Td>
                    <Td nowrap>{r.shipmentNumber}</Td>
                    <Td>{methodName(r.method)}</Td>
                    <Td nowrap className="tabular-nums">{cardText(r) || '—'}</Td>
                    <Td nowrap className="tabular-nums">{expText(r) || '—'}</Td>
                    <Td><PaymentStatus status={r.status} /></Td>
                    <Td right strong nowrap>{txAmount(r)}</Td>
                  </Tr>
                ))}
              </Table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-slate-200">
              <p className="text-sm text-slate-600">{total} {total === 1 ? 'payment' : 'payments'}</p>
              <Pager page={page} pages={pages} busy={loading} onPage={run} />
            </div>
          </div>
        )}
      </Panel>
    </>
  );
}
