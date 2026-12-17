'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { invoiceApi, shipmentApi } from '@/lib/api';
import { ChevronLeft, Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, EmptyState, LoadingRows, PageHeader, Panel, Pill, Table, Td, Tr, link } from '../../_ui/kit';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: string) => {
  const dt = new Date(d);
  return `${String(dt.getDate()).padStart(2, '0')}-${MONTHS[dt.getMonth()]}-${dt.getFullYear()}`;
};
const money = (n: number) => `$${(n || 0).toFixed(2)}`;

const fmtWeight = (parcels: { weight: number; weightUnit?: string; quantity?: number }[]) => {
  if (!parcels?.length) return '—';
  const w = parcels.reduce((t, p) => t + (p.weight || 0) * (p.quantity || 1), 0);
  return `${w.toFixed(2)} ${(parcels[0].weightUnit || 'kg').toUpperCase()}`;
};

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceApi.get(id)
      .then(({ data }) => setInvoice(data.invoice || null))
      .catch((err) => { if (err?.response?.status !== 404) toast.error('Failed to load invoice.'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    if (!invoice) return;
    try {
      const { data } = await shipmentApi.downloadInvoice(invoice._id);
      const a = document.createElement('a');
      a.href = data.invoice;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      a.click();
    } catch { toast.error('Invoice not available.'); }
  };

  const back = <Link href="/account/invoices" className={`inline-flex items-center gap-1 mb-4 text-sm ${link}`}><ChevronLeft className="w-4 h-4" aria-hidden /> Invoices</Link>;

  if (loading) return <>{back}<Panel><LoadingRows /></Panel></>;

  if (!invoice) return <>{back}<Panel><EmptyState icon={FileText} title="Invoice not found">It may have been removed, or the link is incomplete. Open it again from your invoices list.</EmptyState></Panel></>;

  const cur = invoice.currency || 'CAD';
  const weight = fmtWeight(invoice.parcels);
  const order = invoice.orderNumber || invoice.shipmentNumber;

  return (
    <>
      {back}
      <PageHeader title={`Invoice ${invoice.invoiceNumber}`}>
        <Button variant="primary" icon={Download} onClick={handleDownload}>Download PDF</Button>
      </PageHeader>

      <Panel title="Summary" action={<Pill tone={invoice.status === 'Paid' ? 'green' : 'gray'}>{invoice.status}</Pill>}>
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 px-5 sm:px-6 py-5">
          {[
            ['Invoice total', `${money(invoice.total)} ${cur}`],
            ['Amount paid', money(invoice.total)],
            ['Credits', money(invoice.credits)],
            ['Balance due', money(invoice.balance)],
          ].map(([k, v]) => (
            <div key={k}><dt className="text-sm text-slate-600">{k}</dt><dd className="mt-1 text-base font-semibold text-slate-900 tabular-nums">{v}</dd></div>
          ))}
        </dl>
      </Panel>

      <Panel className="mt-6" title="Shipment on this invoice">
        <Table minWidth={680} columns={['Order #', 'Ship date', 'Service', 'Weight', { label: 'On this invoice', right: true }, { label: 'Credits', right: true }]}>
          <Tr>
            <Td nowrap>{invoice.trackingNumber
              ? <Link href={`/track?number=${encodeURIComponent(invoice.trackingNumber)}`} className={link}>{order}</Link>
              : order}</Td>
            <Td nowrap>{fmtDate(invoice.shipDate)}</Td>
            <Td>{invoice.service || '—'}</Td>
            <Td nowrap>{weight}</Td>
            <Td right strong>{money(invoice.total)}</Td>
            <Td right>{money(invoice.credits)}</Td>
          </Tr>
        </Table>
      </Panel>
    </>
  );
}
