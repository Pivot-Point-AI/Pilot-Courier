'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { invoiceApi, shipmentApi } from '@/lib/api';
import { Loader2, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (d: string) => {
  const dt = new Date(d);
  return `${String(dt.getDate()).padStart(2, '0')}-${MONTHS[dt.getMonth()]}-${dt.getFullYear()}`;
};
const money = (n: number) => `$ ${(n || 0).toFixed(2)}`;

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

  if (loading) return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-7 h-7 animate-spin text-[#00529B]" />
    </div>
  );

  if (!invoice) return (
    <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
      <p className="text-gray-500">Invoice not found.</p>
      <Link href="/account/invoices" className="mt-3 text-[#c0392b] hover:underline text-sm inline-block">← Back to Invoices</Link>
    </div>
  );

  const cur = invoice.currency || 'CAD';
  const weight = fmtWeight(invoice.parcels);

  return (
    <div className="space-y-4">
      <Link href="/account/invoices" className="flex items-center gap-1 text-sm text-[#c0392b] hover:underline">
        <span className="text-base">‹</span> Back to Invoices
      </Link>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">Invoice # - {invoice.invoiceNumber} Summary</h2>
          <p className="text-sm text-gray-600 mt-0.5">Status &nbsp;: {invoice.status}</p>
        </div>

        <div className="px-6 py-5 border-b border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1">Invoice Total</p>
              <p className="text-sm text-gray-600">{money(invoice.total)} {cur}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1">Invoice Paid Amount</p>
              <p className="text-sm text-gray-600">{money(invoice.total)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1">Total Credits</p>
              <p className="text-sm text-gray-600">{money(invoice.credits)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1">Balance Due</p>
              <p className="text-sm text-gray-600">{money(invoice.balance)}</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">
            <span className="text-[#00529B] font-bold mr-1">1</span> Orders
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-gray-100">
                {['Order #', 'Ship Date', 'Service', 'Weight', 'On this Invoice', 'Credits'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-4">
                  {invoice.trackingNumber ? (
                    <Link href={`/track?number=${encodeURIComponent(invoice.trackingNumber)}`} className="text-[#c0392b] hover:underline font-medium text-xs">
                      {invoice.orderNumber || invoice.shipmentNumber}
                    </Link>
                  ) : (
                    <span className="text-xs text-gray-600">{invoice.orderNumber || invoice.shipmentNumber}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-xs text-gray-600">{fmtDate(invoice.shipDate)}</td>
                <td className="px-5 py-4 text-xs text-gray-600">{invoice.service || '—'}</td>
                <td className="px-5 py-4 text-xs text-gray-600">{weight}</td>
                <td className="px-5 py-4 text-xs text-gray-600">{money(invoice.total)}</td>
                <td className="px-5 py-4 text-xs text-gray-600">{money(invoice.credits)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex flex-wrap gap-3">
          <button onClick={handleDownload}
            className="flex items-center justify-center gap-2 px-5 py-2 text-sm border border-gray-300 rounded text-gray-600 hover:border-[#00529B] hover:text-[#00529B] transition-all flex-1 sm:flex-initial">
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <Link href="/account/invoices"
            className="flex items-center justify-center gap-2 px-5 py-2 text-sm border border-gray-300 rounded text-gray-500 hover:border-gray-400 transition-all flex-1 sm:flex-initial">
            ← Back to Invoices
          </Link>
        </div>
      </div>
    </div>
  );
}
