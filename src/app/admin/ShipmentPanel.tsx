'use client';
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';

const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-orange focus:outline-none';
const money = (value: number, currency: string) => `${Number(value || 0).toFixed(2)} ${currency}`;

export default function ShipmentPanel({ shipment, onClose, onChanged }: { shipment: any; onClose: () => void; onChanged: () => void }) {
  const [current, setCurrent] = useState(shipment);
  const [codes, setCodes] = useState<string[]>((shipment.customsInvoice?.products || []).map((p: any) => p.hsCode || ''));
  const [adjustments, setAdjustments] = useState<any[]>([]);
  const [historyError, setHistoryError] = useState('');
  const [invoiceReference, setInvoiceReference] = useState('');
  const [carrierAmount, setCarrierAmount] = useState('');
  const [carrierWeight, setCarrierWeight] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const currency = current.payment?.currency || 'CAD';
  const products = current.customsInvoice?.products || [];
  const total = Math.round(Math.round(Number(carrierAmount) * 100) * 1.2) / 100;
  const [confirmingCharge, setConfirmingCharge] = useState(false);
  const [typedTotal, setTypedTotal] = useState('');
  // Unusually large charges (over 100, or more than the customer paid for the booking) need the total typed again.
  const paidAmount = Number(current.payment?.amount) || 0;
  const largeCharge = Number(carrierAmount) > 100 || (paidAmount > 0 && total > paidAmount);
  const typedMatches = !largeCharge || Number(typedTotal) === total;
  const chargeReady = !!current.weightAdjustmentAgreement?.acceptedAt && !!invoiceReference.trim() && !!carrierWeight.trim() && Number.isFinite(total) && Number(carrierAmount) > 0;
  useEffect(() => { setConfirmingCharge(false); setTypedTotal(''); }, [invoiceReference, carrierAmount, carrierWeight]);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { if (!busy) onClose(); return; }
      if (event.key !== 'Tab') return;
      const nodes = Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]') || []);
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', handleKey); previousFocus?.focus(); };
  }, [onClose, busy]);

  const loadHistory = async () => {
    try { const { data } = await adminApi.adjustments(current._id); setAdjustments(data.adjustments); setHistoryError(''); }
    catch (error: any) { setHistoryError(error?.response?.data?.message || 'Could not load adjustment history.'); }
  };
  useEffect(() => { loadHistory(); }, [current._id]);

  const perform = async (action: () => Promise<any>) => {
    setBusy(true); setMessage('');
    try { const result = await action(); setMessage(result.data.message || 'Customs confirmed. You can now retry the label.'); toast.success(result.data.message || 'Customs confirmed.'); }
    catch (error: any) { const text = error?.response?.data?.message || 'The action could not be confirmed. Refresh and check the recorded result.'; setMessage(text); toast.error(text); }
    finally {
      try { const { data } = await adminApi.getShipments({ search: current.shipmentNumber, limit: 5 }); const fresh = data.shipments.find((s: any) => s._id === current._id); if (fresh) setCurrent(fresh); } catch { /* The list can be refreshed separately. */ }
      await loadHistory(); onChanged(); setBusy(false);
    }
  };
  return <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" onClick={() => { if (!busy) onClose(); }}>
    <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="shipment-panel-title" className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-xl" onClick={e => e.stopPropagation()}>
      <div className="sticky top-0 bg-white border-b px-5 py-4 flex justify-between items-center z-10">
        <h2 id="shipment-panel-title" className="font-bold text-brand-navy">Shipment {current.shipmentNumber}</h2>
        <button ref={closeButton} disabled={busy} onClick={onClose} aria-label="Close shipment" className="p-2 rounded hover:bg-gray-100"><X className="w-5 h-5" /></button>
      </div>
      <div className="p-5 space-y-6">
        <section className="text-sm space-y-2">
          <p>Status {current.status?.replace(/_/g, ' ')}</p>
          <p>Tracking {current.trackingNumber || 'Pending'}</p>
          <p>Carrier order {current.netparcelOrderId || 'Not recorded'}</p>
          <p>Booked weight {(current.parcels || []).map((p: any) => `${p.weight * (p.quantity || 1)} ${p.weightUnit}`).join(' + ')}</p>
          {current.lastLabelAttemptAt && <p>Last attempt {new Date(current.lastLabelAttemptAt).toLocaleString()} · {current.labelAttempts || 0} attempts</p>}
          {current.labelFailureMessage && <p role="status" className="bg-red-50 text-red-800 p-3 rounded whitespace-pre-wrap break-words">{current.labelFailureMessage}</p>}
          {current.status === 'label_pending' && !current.labelFailureMessage && <p className="text-amber-800">No failure reason was recorded. Check server logs before retrying.</p>}
        </section>
        {message && <p role="status" className="text-sm bg-gray-100 rounded p-3">{message}</p>}
        {current.customsReview?.required && <section className="space-y-3 border-t pt-4">
          <h3 className="font-semibold text-brand-navy">Customs review</h3>
          <p className="text-sm text-gray-600">Confirm each item classification before purchasing the label.</p>
          {products.map((p: any, index: number) => <label key={index} className="block text-sm space-y-1">
            <span>{p.description} · Quantity {p.quantity} · Made in {p.madeIn} · Value {p.totalPrice} {current.customsInvoice.currency}</span>
            {(p.material || p.audience) && <span className="block text-gray-500">{[p.material, p.audience].filter(Boolean).join(', ')}</span>}
            <span className="block">Verified customs code</span>
            <input className={inputClass} value={codes[index] || ''} onChange={e => setCodes(old => old.map((code, i) => i === index ? e.target.value : code))} />
          </label>)}
          <button disabled={busy || !products.length || codes.some(c => !c.trim())} className="btn-primary disabled:opacity-40" onClick={() => perform(() => adminApi.approveCustoms(current._id, codes))}>Confirm customs</button>
        </section>}
        {current.payment?.status === 'completed' && <section className="space-y-3 border-t pt-4">
          <h3 className="font-semibold text-brand-navy">Carrier weight adjustment</h3>
          {!current.weightAdjustmentAgreement?.acceptedAt && <p className="text-sm text-amber-800">This booking has no recorded adjustment agreement. It cannot be charged using this control.</p>}
          <label className="block text-sm space-y-1"><span>Carrier invoice line reference</span><input className={inputClass} maxLength={120} value={invoiceReference} onChange={e => setInvoiceReference(e.target.value)} /></label>
          <label className="block text-sm space-y-1"><span>Carrier extra amount ({currency})</span><input className={inputClass} type="number" min="0.01" step="0.01" value={carrierAmount} onChange={e => setCarrierAmount(e.target.value)} /></label>
          <label className="block text-sm space-y-1"><span>Carrier weight with unit</span><input className={inputClass} placeholder="For example 3 kg" maxLength={100} value={carrierWeight} onChange={e => setCarrierWeight(e.target.value)} /></label>
          <p className="text-sm font-semibold">Customer charge {money(total, currency)}</p>
          {!confirmingCharge ? (
            <button disabled={busy || !chargeReady} className="btn-primary disabled:opacity-40" onClick={() => setConfirmingCharge(true)}>Charge customer</button>
          ) : (
            <div role="alertdialog" aria-label="Confirm charge" className="border border-amber-300 bg-amber-50 rounded-lg p-4 space-y-3 text-sm">
              <p className="font-semibold">Charge {money(total, currency)} to the customer's saved {current.payment?.method === 'paypal' ? 'PayPal account' : 'card'}?</p>
              <p>Shipment {current.shipmentNumber} · invoice line {invoiceReference.trim()} · carrier weight {carrierWeight.trim()}. The customer paid {money(paidAmount, currency)} for this booking. This takes real money and cannot be undone here.</p>
              {largeCharge && <label className="block space-y-1"><span className="text-red-700 font-semibold">This is a large charge. Type the customer charge ({total.toFixed(2)}) to confirm.</span><input className={inputClass} inputMode="decimal" value={typedTotal} onChange={e => setTypedTotal(e.target.value)} /></label>}
              <div className="flex gap-2">
                <button disabled={busy || !typedMatches} className="btn-primary disabled:opacity-40" onClick={() => { setConfirmingCharge(false); setTypedTotal(''); perform(() => adminApi.chargeAdjustment(current._id, { invoiceReference, carrierAmount: Number(carrierAmount), carrierWeight })); }}>{busy ? 'Processing…' : `Yes, charge ${money(total, currency)}`}</button>
                <button disabled={busy} className="px-4 py-2 rounded-lg border border-gray-300 text-sm" onClick={() => { setConfirmingCharge(false); setTypedTotal(''); }}>Cancel</button>
              </div>
            </div>
          )}
          <p className="text-xs text-gray-500">Use the same invoice line reference for the same adjustment. The result below records whether the charge succeeded or needs attention.</p>
        </section>}
        <section className="border-t pt-4 space-y-3">
          <h3 className="font-semibold text-brand-navy">Adjustment history</h3>
          {historyError ? <p role="alert" className="text-red-700 text-sm">{historyError} <button onClick={loadHistory} className="underline">Retry</button></p> : adjustments.length === 0 ? <p className="text-sm text-gray-500">No adjustments recorded.</p> : adjustments.map(a => <div key={a._id} className="text-sm rounded border p-3 space-y-1"><p className="font-semibold">{a.invoiceReference} · {money(a.amount, a.currency)}</p><p>{a.status?.replace(/_/g, ' ')}</p>{a.reason && <p className="text-red-700">{a.reason}</p>}<p>Booked {a.bookedWeight} · Carrier {a.carrierWeight}</p>{a.providerId && <p className="break-all">Payment {a.providerId}</p>}{a.status === 'succeeded' && <p>{a.emailedAt ? `Receipt sent ${new Date(a.emailedAt).toLocaleString()}` : 'Receipt queued'}</p>}</div>)}
        </section>
      </div>
    </div>
  </div>;
}
