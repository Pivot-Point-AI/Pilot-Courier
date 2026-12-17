'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Elements } from '@stripe/react-stripe-js';
import { ChevronLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentApi, shipmentApi } from '@/lib/api';
import { getStripePromise } from '@/app/booking/_lib/stripe';
import { StripePaymentForm } from '@/app/booking/_components/StripePaymentForm';
import { Alert, Button, Checkbox, Panel, link } from '../../../_ui/kit';

const money = (n: number, cur: string) => `$${n.toFixed(2)} ${cur}`;

type Amount = { total: number; currency: string };

/**
 * Pay now for a booking that was saved without paying. The saved price is never charged: the server re-quotes the
 * booking with the carrier first. Nothing is sent to the carrier and nobody is charged until the card payment succeeds.
 */
export default function PaySavedShipmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [shipment, setShipment] = useState<any>(null);
  const [state, setState] = useState<'loading' | 'review' | 'changed' | 'unavailable' | 'paying' | 'closed'>('loading');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<Amount | null>(null);
  const [message, setMessage] = useState('');
  const [newId, setNewId] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [due, setDue] = useState<Amount | null>(null);
  const [paidTx, setPaidTx] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmFailed, setConfirmFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    shipmentApi.getMyShipment(id)
      .then(({ data }) => {
        if (!alive) return;
        const s = data?.shipment;
        setShipment(s);
        setState(s?.status === 'pending_payment' && s?.payment?.status === 'pending' ? 'review' : 'closed');
      })
      .catch(() => { if (alive) setState('closed'); });
    return () => { alive = false; };
  }, [id]);

  const openPayment = async (shipmentId: string, number: string) => {
    const { data } = await paymentApi.createStripeIntent(shipmentId);
    setNewId(shipmentId); setNewNumber(number);
    setClientSecret(data.clientSecret || '');
    setDue({ total: data.amount, currency: data.currency });
    setState('paying');
  };

  const resume = async (expectedTotal?: number) => {
    if (!agree) { toast.error('Please agree to carrier weight adjustments to continue.'); return; }
    setBusy(true); setMessage('');
    try {
      const { data } = await shipmentApi.resume(id, { acceptWeightAdjustment: true, ...(expectedTotal !== undefined ? { expectedTotal } : {}) });
      await openPayment(data.shipmentId, data.shipmentNumber);
    } catch (err: any) {
      const data = err?.response?.data;
      if (err?.response?.status === 409) {
        const old = shipment?.selectedRate;
        const match = (data?.rates || []).find((r: any) => String(r.serviceCode) === String(old?.serviceCode) && r.currency === old?.currency);
        if (data?.code === 'RATE_CHANGED' && match) { setFresh({ total: match.totalCharge, currency: match.currency }); setState('changed'); return; }
        setMessage('This service is no longer available for the saved details. Please start a new shipment to see current rates.');
        setState('unavailable');
        return;
      }
      toast.error(data?.message || 'Could not open payment. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = useCallback(async (transactionId: string) => {
    setPaidTx(transactionId); setConfirmFailed(false); setConfirming(true);
    try {
      await shipmentApi.confirmPayment(newId, { method: 'stripe', transactionId });
      toast.success('Payment successful.');
      router.replace(`/account/shipments/${newId}`);
    } catch {
      // The card WAS charged. Stay on a calm panel with a retry, never back on a Pay button.
      setConfirmFailed(true);
    } finally {
      setConfirming(false);
    }
  }, [newId, router]);

  const rate = shipment?.selectedRate;
  const saved = shipment?.payment;

  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-4">
      <Link href="/account/shipments" className={`inline-flex items-center gap-1 text-sm ${link}`}><ChevronLeft className="w-4 h-4" aria-hidden /> History &amp; Tracking</Link>
      <h1 className="text-xl font-semibold text-slate-900">Pay for saved shipment</h1>

      {state === 'loading' && <p role="status" className="text-sm text-slate-600 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" aria-hidden /> Loading</p>}

      {state === 'closed' && (
        <Alert>This booking is not waiting for payment any more. <Link href="/account/shipments" className={link}>Back to your shipments</Link></Alert>
      )}

      {state === 'unavailable' && (
        <div className="space-y-3">
          <Alert>{message}</Alert>
          <Link href="/booking" className={`inline-block text-sm ${link}`}>Start a new shipment</Link>
        </div>
      )}

      {(state === 'review' || state === 'changed') && shipment && (
        <Panel>
          <div className="p-5 space-y-4 text-sm text-slate-700">
            <p><span className="font-medium text-slate-900">Order {shipment.shipmentNumber}</span>: {rate?.carrierName} {rate?.serviceName}</p>
            <p>To {shipment.recipient?.city}{shipment.recipient?.province ? `, ${shipment.recipient.province}` : ''}, {shipment.recipient?.country}</p>
            {state === 'review' ? (
              <p>Saved price <span className="font-semibold tabular-nums">{saved ? money(saved.amount, saved.currency) : ''}</span>. We check the carrier price again before you pay. You are not charged until your card payment succeeds.</p>
            ) : (
              <Alert>
                The carrier price changed since you saved this shipment: it was <span className="tabular-nums">{saved ? money(saved.amount, saved.currency) : ''}</span> and is now{' '}
                <span className="font-semibold tabular-nums">{fresh ? money(fresh.total, fresh.currency) : ''}</span>. Nothing has been charged.
              </Alert>
            )}
            <Checkbox checked={agree} onChange={e => setAgree(e.target.checked)}
              label="I authorize Pilot Courier to save my payment method securely with the payment provider and charge it later for any carrier weight adjustment, including applicable service charges. I will receive an email with the booked weight, carrier weight and amount charged." />
            <div className="flex flex-wrap gap-2">
              {state === 'review'
                ? <Button variant="primary" busy={busy} disabled={!agree} onClick={() => resume()}>Continue to payment</Button>
                : <Button variant="primary" busy={busy} disabled={!agree} onClick={() => fresh && resume(fresh.total)}>Accept {fresh ? money(fresh.total, fresh.currency) : ''} and continue</Button>}
              <Link href="/account/shipments" className="inline-flex items-center px-3 text-sm text-slate-600 hover:underline">Keep it saved for later</Link>
            </div>
          </div>
        </Panel>
      )}

      {state === 'paying' && due && (
        paidTx ? (
          <div role="status" aria-live="polite" className="bg-white border border-green-200 rounded-lg p-6 text-center space-y-3">
            <p className="font-semibold text-slate-900">We are checking your payment and confirming your booking.</p>
            <p className="text-sm text-slate-600">{confirming
              ? 'This takes a few seconds. Please keep this page open and do not pay again.'
              : `We need to check the payment status for booking ${newNumber}. Do not start another payment. Check again in a moment; if this keeps happening, contact support with your order number.`}</p>
            {!confirming && confirmFailed && <Button variant="primary" onClick={() => confirm(paidTx)}>Check again</Button>}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-700">Order <span className="font-mono font-semibold">{newNumber}</span>. Total <span className="font-semibold tabular-nums">{money(due.total, due.currency)}</span>.</p>
            <Elements stripe={getStripePromise()} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
              <StripePaymentForm amount={due.total} currency={due.currency} onSuccess={confirm} onBack={() => router.push('/account/shipments')} />
            </Elements>
          </div>
        )
      )}
    </div>
  );
}
