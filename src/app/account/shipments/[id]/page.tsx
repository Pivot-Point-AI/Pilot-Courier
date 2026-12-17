'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { shipmentApi } from '@/lib/api';
import CarrierLogo from '@/components/CarrierLogo';
import { Loader2, Printer, FileText, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_LABEL: Record<string, string> = {
  pending_payment: 'Pending Payment', paid: 'Paid', label_pending: 'Paid', label_generated: 'Ready For Shipping',
  pickup_scheduled: 'Ready For Shipping', in_transit: 'In Transit', out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded', exception: 'Exception',
};

// A paid shipment whose carrier order could not be created is netParcel's "Exception".
const effectiveStatus = (s: any): string =>
  (s.status === 'paid' || s.status === 'label_pending') && s.labelFailure ? 'exception' : s.status;

const hasLabel = (s: any) => ['label_generated', 'pickup_scheduled', 'in_transit', 'out_for_delivery', 'delivered'].includes(s.status);
const cancellable = (s: any) => ['pending_payment', 'paid', 'label_generated', 'pickup_scheduled'].includes(s.status);

const money = (n: unknown, cur?: string) => (typeof n === 'number' ? `$${n.toFixed(2)}${cur ? ` ${cur}` : ''}` : '—');
const fmtDateTime = (d: string) => new Date(d).toLocaleString('en-CA', { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: '2-digit' });
const yesNo = (v: unknown) => (v ? 'Yes' : 'No');

const TABS = ['Order Details', 'Charges', 'Package Details', 'Status Update', 'Commercial Invoice'] as const;
type Tab = typeof TABS[number];

const openPdf = (dataUri: string, filename: string) => {
  const a = document.createElement('a');
  a.href = dataUri;
  a.download = filename;
  a.click();
};

function Field({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-800 mb-1">{label}</p>
      <div className="text-sm text-gray-500 break-words">{children || '—'}</div>
    </div>
  );
}

function AddressBlock({ title, a, residentialLabel }: { title: string; a: any; residentialLabel: string }) {
  if (!a) return null;
  return (
    <div>
      <h3 className="text-base text-gray-800 pb-2 mb-4 border-b border-gray-200">{title}</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Contact Details">
          <p>{a.company || a.name}</p>
          {a.email && <p>{a.email}</p>}
          {a.phone && <p>Phone : {a.phone}</p>}
        </Field>
        <Field label="Address">
          <p>{a.street}</p>
          {a.street2 && <p>{a.street2}</p>}
          <p>{[a.city, a.province].filter(Boolean).join(' , ')}</p>
          <p>{[a.country, a.postalCode].filter(Boolean).join(' , ')}</p>
        </Field>
        <Field label="Attention">{a.name}</Field>
        <Field label={residentialLabel}>{yesNo(a.isResidential)}</Field>
      </div>
    </div>
  );
}

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('Order Details');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { data } = await shipmentApi.getMyShipment(id);
      setShipment(data.shipment || null);
    } catch (err: any) {
      setShipment(null);
      if (err?.response?.status !== 404 && err?.response?.status !== 400) toast.error('Failed to load shipment.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { setLoading(true); load(); }, [load]);

  const handleLabel = async () => {
    setBusy('label');
    try {
      const { data } = await shipmentApi.downloadLabel(id);
      openPdf(data.label, `label-${shipment.shipmentNumber}.pdf`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Label not available yet.');
    } finally { setBusy(null); }
  };

  const handleInvoice = async () => {
    setBusy('invoice');
    try {
      const { data } = await shipmentApi.downloadInvoice(id);
      openPdf(data.invoice, `invoice-${shipment.shipmentNumber}.pdf`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invoice not available.');
    } finally { setBusy(null); }
  };

  const handleDocuments = async () => {
    setBusy('docs');
    try {
      const { data } = await shipmentApi.downloadDocuments(id);
      const docs = data.documents || [];
      if (!docs.length) { toast.error('No customs documents are available yet.'); return; }
      docs.forEach((d, i) => setTimeout(() => openPdf(d.document, `${(d.name || 'document').replace(/[^\w.-]+/g, '_')}-${shipment.shipmentNumber}.pdf`), i * 300));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Documents not available.');
    } finally { setBusy(null); }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this shipment?')) return;
    setBusy('cancel');
    try {
      const { data } = await shipmentApi.cancel(id, 'Customer requested cancellation');
      toast.success(`Cancelled. ${data.refundNote}`);
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Cancellation failed.');
    } finally { setBusy(null); }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-7 h-7 animate-spin text-[#00529B]" />
    </div>
  );

  if (!shipment) return (
    <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
      <p className="text-gray-500">Shipment not found.</p>
      <Link href="/account/shipments" className="mt-3 text-[#c0392b] hover:underline text-sm inline-block">← Back to History</Link>
    </div>
  );

  const s = shipment;
  const status = effectiveStatus(s);
  const rate = s.selectedRate || {};
  const parcels: any[] = s.parcels || [];
  const unit = (parcels[0]?.weightUnit || 'lbs').toUpperCase();
  const totalWeight = parcels.reduce((t, p) => t + (p.weight || 0) * (p.quantity || 1), 0);
  const cur = s.payment?.currency || rate.currency || 'CAD';
  const refs: any[] = (s.references || []).filter((r: any) => r?.referenceValue);
  const products: any[] = s.customsInvoice?.products || [];
  const history: any[] = s.statusHistory || [];
  const pickup = s.pickupDetails;
  const ss = s.specialServices || {};
  const services = ([
    ['Saturday delivery', ss.saturdayDelivery], ['Signature required', ss.signatureRequired], ['Adult signature', ss.adultSignature],
    ['Hold for pickup', ss.holdForPickup], ['Inside pickup', ss.insidePickup], ['Inside delivery', ss.insideDelivery],
    ['Tailgate pickup', ss.tailgatePickup], ['Tailgate delivery', ss.tailgateDelivery],
  ] as [string, boolean][]).filter(([, on]) => on).map(([n]) => n);
  const isIntl = s.shipmentType === 'international';
  const paid = s.payment?.status === 'completed';

  return (
    <div className="space-y-4">
      <Link href="/account/shipments" className="flex items-center gap-1 text-sm text-[#c0392b] hover:underline">
        <span className="text-base">‹</span> Back to History
      </Link>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        {/* Tabs (netParcel's dark strip) */}
        <div className="bg-[#343a40] flex overflow-x-auto" role="tablist">
          {TABS.filter(t => t !== 'Commercial Invoice' || isIntl).map(t => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`px-6 py-4 text-[13px] font-bold text-white whitespace-nowrap transition-colors ${tab === t ? 'bg-black/25' : 'opacity-90 hover:bg-white/10 hover:opacity-100'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg text-gray-800">Order Details for # {s.shipmentNumber}</h2>
            <div className="flex flex-wrap gap-2">
              {hasLabel(s) && (
                <button onClick={handleLabel} disabled={busy === 'label'}
                  className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 disabled:opacity-60 transition-all">
                  {busy === 'label' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />} Print Label
                </button>
              )}
              {paid && (
                <button onClick={handleInvoice} disabled={busy === 'invoice'}
                  className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded border border-gray-300 text-gray-600 hover:border-brand-navy hover:text-brand-navy disabled:opacity-60 transition-all bg-white">
                  {busy === 'invoice' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />} Invoice
                </button>
              )}
              {isIntl && hasLabel(s) && (
                <button onClick={handleDocuments} disabled={busy === 'docs'}
                  className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded border border-gray-300 text-gray-600 hover:border-brand-navy hover:text-brand-navy disabled:opacity-60 transition-all bg-white">
                  {busy === 'docs' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />} Customs Documents
                </button>
              )}
              {cancellable(s) && (
                <button onClick={handleCancel} disabled={busy === 'cancel'}
                  className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 disabled:opacity-60 transition-all">
                  {busy === 'cancel' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />} Cancel Shipment
                </button>
              )}
            </div>
          </div>

          {tab === 'Order Details' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <AddressBlock title="Shipping From" a={s.shipper} residentialLabel="Residential Pickup" />
                <AddressBlock title="Shipping To" a={s.recipient} residentialLabel="Residential Delivery" />
              </div>

              <div>
                <h3 className="text-base text-gray-800 pb-2 mb-4 border-b border-gray-200">Order Details</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-5">
                  <Field label="Customer">{s.shipper?.company || s.shipper?.name}</Field>
                  <Field label="Signature Type">{ss.adultSignature ? 'Adult signature' : ss.signatureRequired ? 'Signature required' : 'None'}</Field>
                  <Field label="Currency">{cur}</Field>
                  <Field label="Quoted Billable Wt.">{totalWeight ? `${totalWeight.toFixed(2)} ${unit}` : '—'}</Field>
                  <Field label="Actual Billable Wt.">{s.billed?.weight}</Field>

                  <div className="col-span-2">
                    <Field label="Service & Carrier">
                      <p>{rate.serviceName || rate.carrierName}</p>
                      <CarrierLogo carrier={rate.carrierName || ''} service={rate.serviceName || ''} className="w-20 h-10 mt-1" />
                    </Field>
                  </div>
                  <Field label="Pickup">{pickup?.method === 'schedule_pickup' ? `Scheduled${pickup.pickupDate ? ` ${pickup.pickupDate}` : ''}` : pickup?.method === 'drop_off' ? 'Drop-off at carrier' : ''}</Field>
                  <Field label="Reference1">{refs[0]?.referenceValue}</Field>
                  <Field label="Reference2">{refs[1]?.referenceValue}</Field>

                  <div className="col-span-2">
                    <Field label="Carrier Tracking#">
                      {s.trackingNumber && (
                        <Link href={`/track?number=${encodeURIComponent(s.trackingNumber)}`} className="text-[#00529B] underline break-all">{s.trackingNumber}</Link>
                      )}
                    </Field>
                  </div>
                  <Field label="Shipment Date">{s.createdAt ? fmtDate(s.createdAt) : ''}</Field>
                  <Field label="Billing Status">{paid ? 'Paid' : 'Not Invoiced'}</Field>
                  <Field label="Status">{STATUS_LABEL[status] || status.replace(/_/g, ' ')}</Field>
                </div>
                {services.length > 0 && <p className="mt-4 text-xs text-gray-500">Special services: {services.join(', ')}</p>}
                {status === 'exception' && <p className="mt-4 text-xs text-red-600">The carrier label has not been issued yet. We are working on it.</p>}
              </div>

              <div className="flex justify-end border-t border-gray-200 pt-4">
                <span className="inline-block border border-[#c0392b] text-[#c0392b] rounded px-4 py-2 text-sm">
                  Quoted Charge: {money(s.payment?.amount, cur)}
                </span>
              </div>
            </>
          )}

          {tab === 'Charges' && (
            <div className="max-w-lg space-y-3 text-sm">
              <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Service</span><span className="text-gray-800">{rate.serviceName || '—'}</span></div>
              <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Quoted Charge</span><span className="text-gray-800">{money(s.payment?.amount, cur)}</span></div>
              {s.billed && typeof s.billed.charge === 'number' && (
                <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Billed Charge</span><span className="text-gray-800">{money(s.billed.charge, s.billed.currency || cur)}</span></div>
              )}
              <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Payment Method</span><span className="text-gray-800 capitalize">{s.payment?.method || '—'}</span></div>
              <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Payment Status</span><span className="text-gray-800 capitalize">{s.payment?.status || '—'}</span></div>
              {s.payment?.paidAt && <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Paid On</span><span className="text-gray-800">{fmtDateTime(s.payment.paidAt)}</span></div>}
              {typeof s.payment?.refundedAmount === 'number' && s.payment.refundedAmount > 0 && (
                <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Refunded</span><span className="text-gray-800">{money(s.payment.refundedAmount, cur)}</span></div>
              )}
              {s.cancellation && (
                <div className="flex justify-between border-b border-gray-100 pb-2"><span className="text-gray-600">Cancelled</span><span className="text-gray-800">{s.cancellation.requestedAt ? fmtDateTime(s.cancellation.requestedAt) : ''}</span></div>
              )}
            </div>
          )}

          {tab === 'Package Details' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['#', 'Description', 'Qty', 'Weight', 'Length', 'Width', 'Height', 'Insurance'].map(h => (
                      <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parcels.map((p, i) => (
                    <tr key={i} className="border-b border-gray-50 text-xs text-gray-600">
                      <td className="px-3 py-3">{i + 1}</td>
                      <td className="px-3 py-3">{p.description || '—'}</td>
                      <td className="px-3 py-3">{p.quantity || 1}</td>
                      <td className="px-3 py-3">{p.weight} {(p.weightUnit || 'lbs').toUpperCase()}</td>
                      <td className="px-3 py-3">{p.length} {p.dimensionUnit || 'in'}</td>
                      <td className="px-3 py-3">{p.width} {p.dimensionUnit || 'in'}</td>
                      <td className="px-3 py-3">{p.height} {p.dimensionUnit || 'in'}</td>
                      <td className="px-3 py-3">{p.insuranceAmount ? money(p.insuranceAmount, cur) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {s.packagingType && <p className="mt-3 text-xs text-gray-500">Packaging: {s.packagingType}</p>}
            </div>
          )}

          {tab === 'Status Update' && (
            history.length === 0 ? (
              <p className="text-sm text-gray-500">No status updates yet.</p>
            ) : (
              <table className="w-full text-sm max-w-xl">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Date</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...history].reverse().map((h, i) => (
                    <tr key={i} className="border-b border-gray-50 text-xs text-gray-600">
                      <td className="px-3 py-3 whitespace-nowrap">{h.timestamp ? fmtDateTime(h.timestamp) : '—'}</td>
                      <td className="px-3 py-3">{STATUS_LABEL[h.status] || String(h.status || '').replace(/_/g, ' ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {tab === 'Commercial Invoice' && isIntl && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Field label="Reason for Export">{s.customsInvoice?.reasonForExport}</Field>
                <Field label="Tax Type">{s.customsInvoice?.taxType}</Field>
                <Field label="Tax ID">{s.customsInvoice?.taxId}</Field>
                <Field label="Total Value">{money(s.customsInvoice?.totalValue, s.customsInvoice?.currency)}</Field>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Description', 'HS Code', 'Made In', 'Qty', 'Unit Price', 'Total'].map(h => (
                        <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr><td colSpan={6} className="px-3 py-4 text-xs text-gray-500">No customs items on file.</td></tr>
                    ) : products.map((p, i) => (
                      <tr key={i} className="border-b border-gray-50 text-xs text-gray-600">
                        <td className="px-3 py-3">{p.description}</td>
                        <td className="px-3 py-3">{p.hsCode || '—'}</td>
                        <td className="px-3 py-3">{p.madeIn || '—'}</td>
                        <td className="px-3 py-3">{p.quantity}</td>
                        <td className="px-3 py-3">{money(p.unitPrice, s.customsInvoice?.currency)}</td>
                        <td className="px-3 py-3">{money(p.totalPrice, s.customsInvoice?.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
