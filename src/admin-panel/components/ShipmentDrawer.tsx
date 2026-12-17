'use client';
import { useEffect, useRef, useState } from 'react';
import { X, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi, apiMessage, CANCELLABLE, STATUSES, customerEmail, customerName, label, money, when } from '@/admin-panel/lib/api';
import { useAttention } from '@/admin-panel/lib/attention';
import { StatusBadge } from './ui';
import { useDialog } from './Dialog';

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="flex justify-between gap-6 py-1.5 text-[13px]"><span className="text-slate-400 shrink-0">{k}</span><span className="text-right text-slate-800 break-words min-w-0">{v || '—'}</span></div>;
}
function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-6"><h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">{title}</h3><div className="border-t border-slate-100 pt-1.5">{children}</div></section>;
}
const addr = (a: any) => a ? [a.name, a.company, a.address1 || a.street, a.city, a.province, a.postalCode, a.country].filter(Boolean).join(', ') : '—';

export default function ShipmentDrawer({ shipment, onClose, onChanged }: { shipment: any; onClose: () => void; onChanged: () => void }) {
  const attention = useAttention();
  const dialog = useDialog();
  const [s, setS] = useState<any>(shipment);
  const [adjustments, setAdjustments] = useState<any[]>([]);
  useEffect(() => { adminApi.adjustments(s._id).then(r => setAdjustments(r.data.adjustments)).catch(() => {}); }, [s]);
  const [invoice, setInvoice] = useState('');
  const [carrierCost, setCarrierCost] = useState('');
  const [carrierWeight, setCarrierWeight] = useState('');
  const [codes, setCodes] = useState<string[]>((shipment.customsInvoice?.products || []).map((p: any) => p.hsCode || ''));
  const [busy, setBusy] = useState(false);
  const [newStatus, setNewStatus] = useState(shipment.status);
  const [note, setNote] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  const cur = s.payment?.currency || 'CAD';
  const c = s.cancellation || {};

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  // After any action, re-read this one shipment so the drawer shows the true state.
  const reload = async () => {
    try {
      const { data } = await adminApi.shipments({ search: s.shipmentNumber, limit: 5 });
      const fresh = (data.shipments as any[]).find(x => x._id === s._id);
      if (fresh) { setS(fresh); setNewStatus(fresh.status); }
    } catch { /* the list refresh below still runs */ }
    attention.refresh();
    onChanged();
  };

  const run = async (fn: () => Promise<string | void>, failText: string) => {
    setBusy(true);
    try { const msg = await fn(); if (msg) toast.success(msg); }
    catch (err) { toast.error(apiMessage(err, failText)); }
    finally { await reload(); setBusy(false); }
  };

  const cancel = async () => {
    const reason = await dialog.prompt({ title: `Cancel ${s.shipmentNumber}?`, message: 'The carrier order is cancelled too. The reason is kept in the history.', label: 'Reason',
      defaultValue: 'Cancelled by staff for the customer', confirmLabel: 'Cancel shipment', tone: 'danger', required: true });
    if (reason === null) return;
    run(async () => {
      const { data } = await adminApi.cancel(s._id, reason);
      return data.refundNeedsReview ? 'Cancelled. Check with the carrier, then use Refund.'
        : data.refundAmount > 0 ? `Cancelled. Refund due: ${money(data.refundAmount, cur)}. Use Refund to pay it.` : 'Cancelled.';
    }, 'Could not cancel this shipment.');
  };

  const retry = async () => {
    let confirmNotBooked = false;
    if (s.labelFailure === 'uncertain') {
      if (!await dialog.confirm({ title: 'Check the carrier first', tone: 'warn', confirmLabel: 'I checked, retry',
        message: 'The carrier did not answer the first time, so the order may already exist.\n\nOpen the carrier portal and check there is NO order for this shipment. Continue only if you checked and it does not exist.' })) return;
      confirmNotBooked = true;
    } else if (!await dialog.confirm({ title: 'Create the label again?', message: `A new carrier order will be booked for ${s.shipmentNumber}. If the booked ship date has passed, today's date is used.`, confirmLabel: 'Retry label' })) return;
    run(async () => { const { data } = await adminApi.retryLabel(s._id, confirmNotBooked); return `Label created. Tracking ${data.trackingNumber || ''}`; }, 'The label could not be created.');
  };

  const release = async () => {
    if (!await dialog.confirm({ title: 'Email the label?', message: `The label for ${s.shipmentNumber} will be sent to ${s.guestEmail}.`, confirmLabel: 'Send label' })) return;
    run(async () => { await adminApi.releaseLabel(s._id); return 'Label emailed to the booking address.'; }, 'Could not send the label.');
  };

  const refund = async () => {
    const hint = c.needsReview
      ? `Cancelled after the booking day. Ask the carrier first.\nIf the carrier gives its cost back: ${money(c.ifCarrierRefunds, cur)}\nIf the carrier keeps its cost (our part only): ${c.ifCarrierKeeps != null ? money(c.ifCarrierKeeps, cur) : 'price minus carrier cost'}`
      : `Amount due by the rule: ${money(c.refundAmount, cur)}`;
    const suggested = c.needsReview ? c.ifCarrierKeeps : c.refundAmount;
    const answer = await dialog.prompt({ title: `Refund ${s.shipmentNumber}`, message: `The customer paid ${money(s.payment?.amount, cur)}.\n\n${hint}`, label: `Amount to refund (${cur})`,
      defaultValue: suggested != null ? String(suggested) : '', type: 'number', confirmLabel: 'Continue', required: true });
    if (answer === null) return;
    const amount = Number(answer);
    if (!(amount > 0)) { toast.error('Enter an amount above 0.'); return; }
    if (!await dialog.confirm({ title: `Refund ${money(amount, cur)}?`, message: "The money goes back to the customer's original payment method. This cannot be undone.", confirmLabel: `Refund ${money(amount, cur)}`, tone: 'danger' })) return;
    run(async () => { const { data } = await adminApi.refund(s._id, amount); return data.message || 'Refunded.'; }, 'The refund failed. Nothing was changed.');
  };

  const saveStatus = async () => {
    if (newStatus === s.status) return;
    if (!await dialog.confirm({ title: `Change status to "${label(newStatus)}"?`, message: 'This only changes the record here. It does not contact the carrier or the customer.', confirmLabel: 'Change status' })) return;
    run(async () => { await adminApi.updateStatus(s._id, newStatus, note || undefined); setNote(''); return 'Status updated.'; }, 'Could not update the status.');
  };

  const copy = (text: string) => navigator.clipboard?.writeText(text).then(() => toast.success('Copied.'));
  const paid = s.payment?.status === 'completed';
  const hasProducts = (s.customsInvoice?.products || []).length > 0;
  // Customs codes can be edited while the order is in review, or when the carrier rejected the label (older bookings
  // were never put into review and may carry a placeholder such as 9999.99).
  const canFixCustoms = hasProducts && (!!s.customsReview?.required || (s.status === 'label_pending' && s.labelFailure === 'rejected' && paid));
  const htsProblem = /HTS|harmonized|customs/i.test(s.labelFailureMessage || '');
  const canRetry = s.status === 'label_pending' && paid && !s.customsReview?.required;
  const canRelease = s.isGuest && !s.userId && paid && s.guestEmail && !['cancelled', 'label_pending'].includes(s.status);
  const canCancel = CANCELLABLE.includes(s.status);
  const canRefund = s.status === 'cancelled' && paid && !s.payment?.refundId;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label={`Shipment ${s.shipmentNumber}`} className="w-full max-w-[34rem] bg-white h-full overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white/95 backdrop-blur z-10 px-6 py-4 border-b border-[color:var(--line)] flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2"><p className="font-mono text-base font-bold text-brand-navy">{s.shipmentNumber}</p><button className="p-1 text-slate-400 hover:text-slate-700" aria-label="Copy shipment number" onClick={() => copy(s.shipmentNumber)}><Copy className="w-3.5 h-3.5" /></button></div>
            <div className="mt-1"><StatusBadge status={s.status} /></div>
          </div>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6">
          {(canRetry || canRelease || canCancel || canRefund || s.payment?.refundId) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {canRetry && <button disabled={busy} onClick={retry} className="btn btn-warn">Retry label</button>}
              {canRelease && <button disabled={busy} onClick={release} className="btn btn-outline">Send label by email</button>}
              {canRefund && <button disabled={busy} onClick={refund} className="btn btn-ok">Refund</button>}
              {canCancel && <button disabled={busy} onClick={cancel} className="btn btn-danger">Cancel shipment</button>}
              {s.payment?.refundId && <span className="text-sm text-emerald-700 font-semibold self-center">Refunded {s.payment?.refundedAmount != null ? money(s.payment.refundedAmount, cur) : ''}</span>}
            </div>
          )}

          {s.labelFailure && <p className="mb-6 text-[13px] bg-red-50 text-red-700 rounded-lg p-3">Label {s.labelFailure === 'uncertain' ? 'status unknown (no answer from the carrier)' : 'rejected'}{s.labelFailureMessage ? `: ${s.labelFailureMessage}` : ''}</p>}
          {canRefund && c.needsReview && <p className="mb-6 text-[13px] bg-amber-50 text-amber-800 rounded-lg p-3">Cancelled after the booking day. Ask the carrier whether it returns its cost, then refund the matching amount below.</p>}

          {canFixCustoms && <Block title={s.customsReview?.required ? 'Customs review' : 'Correct customs codes'}>
            <p className="text-sm mb-2">{s.customsReview?.required ? 'Confirm each product code before issuing the label.' : htsProblem ? 'The carrier refused the label because a product code is missing or not a real 10-digit HTS code. Enter the correct code for each product, then retry the label.' : 'Correct the product codes if the carrier rejected them, then retry the label.'}</p>
            <p className="text-xs text-slate-400 mb-2">UPS, FedEx, DHL, Purolator and Asendia need a 10-digit HTS code (for example 6109.10.0004) on shipments to the US.</p>
            {(s.customsInvoice?.products || []).map((p: any, i: number) => <label className="block text-sm mb-2" key={i}>{p.description} ({p.material || 'material unspecified'}, {p.audience || 'audience unspecified'})<input aria-label={`Verified code for ${p.description}`} className="input" value={codes[i] || ''} onChange={e => setCodes(old => old.map((c, j) => j === i ? e.target.value : c))} /></label>)}
            <button disabled={busy} className="btn btn-outline" onClick={() => run(async () => { await adminApi.approveCustoms(s._id, codes); return 'Codes saved. You can now retry the label.'; }, 'Could not save the codes.')}>{s.customsReview?.required ? 'Confirm customs' : 'Save codes'}</button>
          </Block>}
          {paid && <Block title="Carrier weight adjustment">
            {adjustments.map(a => <p key={a._id} className="text-sm mb-2">{a.invoiceReference} — {money(a.amount, cur)} — {a.status}{a.reason ? ` — ${a.reason}` : ''}{a.status === 'succeeded' && !a.emailedAt ? ' — email queued' : ''}</p>)}
            <label className="block text-sm">Invoice line reference<input className="input" value={invoice} onChange={e => setInvoice(e.target.value)} /></label>
            <label className="block text-sm">Carrier extra amount ({cur})<input className="input" type="number" step="0.01" min="0.01" value={carrierCost} onChange={e => setCarrierCost(e.target.value)} /></label>
            <label className="block text-sm">Carrier weight with unit<input className="input" value={carrierWeight} onChange={e => setCarrierWeight(e.target.value)} /></label>
            <p className="text-sm my-2">Customer charge {money(Math.round(Number(carrierCost) * 120) / 100, cur)}</p>
            <button className="btn btn-warn" disabled={busy || !invoice.trim() || !carrierWeight.trim() || !(Number(carrierCost) > 0)} onClick={() => run(async () => { const { data } = await adminApi.chargeAdjustment(s._id, { invoiceReference: invoice, carrierAmount: Number(carrierCost), carrierWeight }); return data.message; }, 'Could not confirm adjustment charge.')}>Charge customer</button>
          </Block>}
          <Block title="Customer">
            <Row k="Name" v={customerName(s)} />
            <Row k="Email" v={customerEmail(s) === '—' ? '' : customerEmail(s)} />
            <Row k="Phone" v={s.userId?.phone || s.guestPhone} />
          </Block>
          <Block title="Route">
            <Row k="From" v={addr(s.shipper)} />
            <Row k="To" v={addr(s.recipient)} />
          </Block>
          <Block title="Service">
            <Row k="Carrier" v={`${s.selectedRate?.carrierName || ''} ${s.selectedRate?.serviceName || ''}`.trim()} />
            <Row k="Handover" v={s.pickupDetails?.method === 'schedule_pickup' ? `Pickup ${s.pickupDetails?.pickupDate || ''}` : 'Drop-off'} />
            <Row k="Tracking" v={s.trackingNumber} />
            <Row k="Carrier order ID" v={s.netparcelOrderId} />
          </Block>
          <Block title="Payment">
            <Row k="Amount" v={money(s.payment?.amount, cur)} />
            <Row k="Status" v={s.payment?.status} />
            <Row k="Method" v={s.payment?.method} />
            <Row k="Paid at" v={s.payment?.paidAt ? when(s.payment.paidAt) : ''} />
          </Block>
          {s.cancellation && (
            <Block title="Cancellation">
              <Row k="When" v={when(c.requestedAt)} />
              <Row k="Reason" v={c.reason} />
              <Row k="Refund due" v={c.needsReview ? 'Needs review' : money(c.refundAmount, cur)} />
              {c.needsReview && <><Row k="If carrier refunds" v={money(c.ifCarrierRefunds, cur)} /><Row k="If carrier keeps its cost" v={c.ifCarrierKeeps != null ? money(c.ifCarrierKeeps, cur) : 'unknown'} /></>}
              <Row k="Carrier cost" v={c.carrierCost != null ? money(c.carrierCost, cur) : ''} />
              <Row k="Fee" v={c.fee ? money(c.fee, cur) : 'none'} />
            </Block>
          )}

          <Block title="Change status by hand">
            <div className="flex gap-2 mb-2">
              <select className="input" aria-label="New status" value={newStatus} onChange={e => setNewStatus(e.target.value)}>{STATUSES.map(x => <option key={x} value={x}>{label(x)}</option>)}</select>
              <button className="btn btn-outline" disabled={busy || newStatus === s.status} onClick={saveStatus}>Save</button>
            </div>
            <input className="input" aria-label="Note" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} />
            <p className="text-xs text-slate-400 mt-1.5">Changes the record only. The carrier and the customer are not contacted.</p>
          </Block>

          <Block title="History">
            <ol className="relative border-l border-slate-200 ml-1.5 pl-4 space-y-3 mt-2">
              {(s.statusHistory || []).slice().reverse().map((h: any, i: number) => (
                <li key={i} className="relative text-[13px]">
                  <span className="absolute -left-[22px] top-1 w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white" aria-hidden />
                  <p className="font-semibold capitalize text-slate-800">{label(h.status)}</p>
                  <p className="text-xs text-slate-400">{when(h.timestamp)}{h.note ? ` · ${h.note}` : ''}</p>
                </li>
              ))}
            </ol>
          </Block>
        </div>
      </aside>
    </div>
  );
}
