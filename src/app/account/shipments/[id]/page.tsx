'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { shipmentApi } from '@/lib/api';
import CarrierLogo from '@/components/CarrierLogo';
import { ChevronLeft, FileText, Package, Printer, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Alert, Button, CopyButton, EmptyState, LoadingRows, Panel, Table, Td, Tr, link } from '../../_ui/kit';
import { CancelShipmentModal, STATUS_LABEL as LABELS, StatusPill, cancellable, effectiveStatus, hasLabel } from '../_status';

const STATUS_LABEL: Record<string, string> = { ...LABELS, label_pending: 'Paid' };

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

function Field({ label, children, className }: { label: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`min-w-0 ${className || ''}`}>
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-900 break-words">{children || '—'}</dd>
    </div>
  );
}

function AddressBlock({ title, a, residentialLabel }: { title: string; a: any; residentialLabel: string }) {
  if (!a) return null;
  return (
    <Panel title={title}>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 px-5 sm:px-6 py-5">
        <Field label="Contact">
          <p className="font-medium">{a.company || a.name}</p>
          {a.email && <p>{a.email}</p>}
          {a.phone && <p>{a.phone}</p>}
        </Field>
        <Field label="Address">
          <p>{a.street}</p>
          {a.street2 && <p>{a.street2}</p>}
          <p>{[a.city, a.province].filter(Boolean).join(', ')}</p>
          <p>{[a.country, a.postalCode].filter(Boolean).join(', ')}</p>
        </Field>
        <Field label="Attention">{a.name}</Field>
        <Field label={residentialLabel}>{yesNo(a.isResidential)}</Field>
      </dl>
    </Panel>
  );
}

const Line = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex justify-between gap-6 px-5 sm:px-6 py-3.5 text-sm"><dt className="text-slate-600">{label}</dt><dd className="text-right text-slate-900 tabular-nums">{children}</dd></div>
);

export default function ShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('Order Details');
  const [busy, setBusy] = useState<string | null>(null);
  const [askCancel, setAskCancel] = useState(false);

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
    setBusy('cancel');
    try {
      const { data } = await shipmentApi.cancel(id, 'Customer requested cancellation');
      setAskCancel(false);
      toast.success(`Cancelled. ${data.refundNote}`);
      await load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Cancellation failed.');
    } finally { setBusy(null); }
  };

  const back = <Link href="/account/shipments" className={`inline-flex items-center gap-1 mb-4 text-sm ${link}`}><ChevronLeft className="w-4 h-4" aria-hidden /> History &amp; Tracking</Link>;

  if (loading) return <>{back}<Panel><LoadingRows rows={6} /></Panel></>;

  if (!shipment) return <>{back}<Panel><EmptyState icon={Package} title="Shipment not found">The link may be incomplete. Open the shipment again from your history.</EmptyState></Panel></>;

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
    <>
      {back}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Shipment {s.shipmentNumber}</h1>
          <StatusPill status={status} label={STATUS_LABEL[status]} />
        </div>
        <div className="flex flex-wrap gap-2 [&>*]:flex-1 sm:[&>*]:flex-initial">
          {cancellable(s) && <Button icon={XCircle} onClick={() => setAskCancel(true)}>Cancel shipment</Button>}
          {isIntl && hasLabel(s) && <Button icon={FileText} busy={busy === 'docs'} onClick={handleDocuments}>Customs documents</Button>}
          {paid && <Button icon={FileText} busy={busy === 'invoice'} onClick={handleInvoice}>Invoice</Button>}
          {hasLabel(s) && <Button variant="primary" icon={Printer} busy={busy === 'label'} onClick={handleLabel}>Print label</Button>}
        </div>
      </div>

      {status === 'exception' && <Alert className="mb-5">The carrier label has not been issued yet. We are working on it.</Alert>}

      <div role="tablist" aria-label="Shipment details" className="flex overflow-x-auto border-b border-slate-300 mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TABS.filter(t => t !== 'Commercial Invoice' || isIntl).map(t => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`flex-shrink-0 px-4 h-11 -mb-px border-b-[3px] text-sm whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00529B] ${tab === t ? 'border-[#00529B] font-semibold text-[#00529B]' : 'border-transparent font-medium text-slate-600 hover:text-slate-900'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Order Details' && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <AddressBlock title="Shipping from" a={s.shipper} residentialLabel="Residential pickup" />
            <AddressBlock title="Shipping to" a={s.recipient} residentialLabel="Residential delivery" />
          </div>

          <Panel title="Order" action={<p className="text-sm text-slate-600">Quoted charge <span className="ml-1.5 text-base font-semibold text-slate-900 tabular-nums">{money(s.payment?.amount, cur)}</span></p>}>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 px-5 sm:px-6 py-5">
              <Field label="Service & carrier" className="col-span-2 lg:col-span-1">
                <p>{rate.serviceName || rate.carrierName}</p>
                <CarrierLogo carrier={rate.carrierName || ''} service={rate.serviceName || ''} className="w-20 h-10 mt-1" />
              </Field>
              <Field label="Carrier tracking #" className="col-span-2 lg:col-span-1">
                {s.trackingNumber && <span className="inline-flex items-center gap-1"><Link href={`/track?number=${encodeURIComponent(s.trackingNumber)}`} className={`break-all tabular-nums ${link}`}>{s.trackingNumber}</Link><CopyButton text={s.trackingNumber} label="Copy tracking number" /></span>}
              </Field>
              <Field label="Shipment date">{s.createdAt ? fmtDate(s.createdAt) : ''}</Field>
              <Field label="Pickup">{pickup?.method === 'schedule_pickup' ? `Scheduled${pickup.pickupDate ? ` ${pickup.pickupDate}` : ''}` : pickup?.method === 'drop_off' ? 'Drop-off at carrier' : ''}</Field>
              <Field label="Quoted billable weight">{totalWeight ? `${totalWeight.toFixed(2)} ${unit}` : '—'}</Field>
              <Field label="Actual billable weight">{s.billed?.weight}</Field>
              <Field label="Billing status">{paid ? 'Paid' : 'Not invoiced'}</Field>
              <Field label="Currency">{cur}</Field>
              <Field label="Customer">{s.shipper?.company || s.shipper?.name}</Field>
              <Field label="Signature">{ss.adultSignature ? 'Adult signature' : ss.signatureRequired ? 'Signature required' : 'None'}</Field>
              <Field label="Reference 1">{refs[0]?.referenceValue}</Field>
              <Field label="Reference 2">{refs[1]?.referenceValue}</Field>
              {services.length > 0 && <Field label="Special services" className="col-span-2 lg:col-span-4">{services.join(', ')}</Field>}
            </dl>
          </Panel>
        </div>
      )}

      {tab === 'Charges' && (
        <Panel className="max-w-2xl">
          <dl className="divide-y divide-slate-100">
            <Line label="Service">{rate.serviceName || '—'}</Line>
            <Line label="Quoted charge"><span className="font-semibold">{money(s.payment?.amount, cur)}</span></Line>
            {s.billed && typeof s.billed.charge === 'number' && <Line label="Billed charge">{money(s.billed.charge, s.billed.currency || cur)}</Line>}
            <Line label="Payment method"><span className="capitalize">{s.payment?.method || '—'}</span></Line>
            <Line label="Payment status"><span className="capitalize">{s.payment?.status || '—'}</span></Line>
            {s.payment?.paidAt && <Line label="Paid on">{fmtDateTime(s.payment.paidAt)}</Line>}
            {typeof s.payment?.refundedAmount === 'number' && s.payment.refundedAmount > 0 && <Line label="Refunded">{money(s.payment.refundedAmount, cur)}</Line>}
            {s.cancellation && <Line label="Cancelled">{s.cancellation.requestedAt ? fmtDateTime(s.cancellation.requestedAt) : ''}</Line>}
          </dl>
        </Panel>
      )}

      {tab === 'Package Details' && (
        <Panel>
          <Table minWidth={720} columns={['#', 'Description', ...['Qty', 'Weight', 'Length', 'Width', 'Height', 'Insurance'].map(label => ({ label, right: true }))]}>
            {parcels.map((p, i) => (
              <Tr key={i}>
                <Td>{i + 1}</Td>
                <Td strong>{p.description || '—'}</Td>
                <Td right>{p.quantity || 1}</Td>
                <Td right nowrap>{p.weight} {(p.weightUnit || 'lbs').toUpperCase()}</Td>
                <Td right nowrap>{p.length} {p.dimensionUnit || 'in'}</Td>
                <Td right nowrap>{p.width} {p.dimensionUnit || 'in'}</Td>
                <Td right nowrap>{p.height} {p.dimensionUnit || 'in'}</Td>
                <Td right nowrap>{p.insuranceAmount ? money(p.insuranceAmount, cur) : '—'}</Td>
              </Tr>
            ))}
          </Table>
          {s.packagingType && <p className="px-5 sm:px-6 py-3.5 border-t border-slate-200 text-sm text-slate-600">Packaging: {s.packagingType}</p>}
        </Panel>
      )}

      {tab === 'Status Update' && (
        <Panel className="max-w-2xl">
          {history.length === 0 ? <p className="px-5 sm:px-6 py-6 text-sm text-slate-600">No status updates yet.</p> : (
            <ol className="px-5 sm:px-6 py-5">
              {[...history].reverse().map((h, i, all) => (
                <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < all.length - 1 && <span className="absolute left-[5px] top-4 bottom-[-4px] w-px bg-slate-300" aria-hidden />}
                  <span className={`relative mt-1.5 w-[11px] h-[11px] rounded-full flex-shrink-0 ${i === 0 ? 'bg-[#00529B]' : 'bg-slate-400'}`} aria-hidden />
                  <div className="text-sm">
                    <p className={i === 0 ? 'font-semibold text-slate-900' : 'text-slate-900'}>{STATUS_LABEL[h.status] || String(h.status || '').replace(/_/g, ' ')}</p>
                    <p className="mt-0.5 text-slate-600 tabular-nums">{h.timestamp ? fmtDateTime(h.timestamp) : '—'}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      )}

      {tab === 'Commercial Invoice' && isIntl && (
        <div className="space-y-6">
          <Panel>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 px-5 sm:px-6 py-5">
              <Field label="Reason for export">{s.customsInvoice?.reasonForExport}</Field>
              <Field label="Tax type">{s.customsInvoice?.taxType}</Field>
              <Field label="Tax ID">{s.customsInvoice?.taxId}</Field>
              <Field label="Total value">{money(s.customsInvoice?.totalValue, s.customsInvoice?.currency)}</Field>
            </dl>
          </Panel>
          <Panel title="Items">
            {products.length === 0 ? <p className="px-5 sm:px-6 py-6 text-sm text-slate-600">No customs items on file.</p> : (
              <Table minWidth={720} columns={['Description', 'HS code', 'Made in', ...['Qty', 'Unit price', 'Total'].map(label => ({ label, right: true }))]}>
                {products.map((p, i) => (
                  <Tr key={i}>
                    <Td strong>{p.description}</Td>
                    <Td nowrap>{p.hsCode || '—'}</Td>
                    <Td>{p.madeIn || '—'}</Td>
                    <Td right>{p.quantity}</Td>
                    <Td right nowrap>{money(p.unitPrice, s.customsInvoice?.currency)}</Td>
                    <Td right nowrap>{money(p.totalPrice, s.customsInvoice?.currency)}</Td>
                  </Tr>
                ))}
              </Table>
            )}
          </Panel>
        </div>
      )}

      {askCancel && <CancelShipmentModal number={s.shipmentNumber} busy={busy === 'cancel'} onConfirm={handleCancel} onClose={() => setAskCancel(false)} />}
    </>
  );
}
