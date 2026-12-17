'use client';
import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentApi, type SavedCard } from '@/lib/api';
import { brandName } from '@/lib/saved-cards';
import { getStripePromise } from '../_lib/stripe';

/**
 * One-click payment with the card the person saved (Settings: Skip Payment Confirmation Page = Yes).
 * The amount is whatever the server holds for the booking; this component only asks the server to charge it.
 * It never marks anything paid: on success the caller runs the normal payment confirmation.
 */
export function SavedCardPay({ shipmentId, card, amount, currency, onSuccess, onUseDifferent, onBack }: {
  shipmentId: string; card: Pick<SavedCard, 'id' | 'brand' | 'last4'>; amount: number; currency: string;
  onSuccess: (transactionId: string) => void; onUseDifferent: () => void; onBack: () => void;
}) {
  const [paying, setPaying] = useState(false);

  const pay = async () => {
    setPaying(true);
    try {
      const { data } = await paymentApi.paySaved(shipmentId, card.id);
      if (data.requiresAction && data.clientSecret) {
        // The bank wants 3D Secure: Stripe shows its own window; card details never reach us.
        const stripe = await getStripePromise();
        if (!stripe) { toast.error('Payment could not start. Please use a different card.'); return; }
        const { error, paymentIntent } = await stripe.handleNextAction({ clientSecret: data.clientSecret });
        if (error) { toast.error(error.message || 'Card verification failed. Please try again or use a different card.'); return; }
        if (paymentIntent?.status === 'succeeded') onSuccess(paymentIntent.id);
        else toast.error('The payment was not completed. Please try again or use a different card.');
        return;
      }
      if (data.status === 'succeeded') onSuccess(data.intentId);
      else toast('Your payment is still processing. Please do not pay again; we will email you once it is confirmed.');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Payment failed. Please try again or use a different card.');
    } finally {
      setPaying(false);
    }
  };

  const label = `${brandName(card.brand)} \u2022\u2022\u2022\u2022 ${card.last4}`;
  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-700 text-sm">Pay with your saved card</h3>
          <div className="flex items-center gap-1.5 text-xs text-gray-400"><Lock className="w-3 h-3" /> Secured by Stripe</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
          <span className="text-sm text-gray-600">Total Charge</span>
          <span className="font-bold text-brand-navy text-lg">${amount.toFixed(2)} <span className="text-xs font-normal text-gray-400">{currency}</span></span>
        </div>
        <button type="button" onClick={onUseDifferent} disabled={paying} className="mt-4 text-sm text-gray-600 underline hover:text-brand-navy disabled:opacity-60">
          Use a different card
        </button>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button type="button" onClick={onBack} disabled={paying}
          className="px-5 py-2 text-sm font-semibold border border-gray-300 rounded text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all bg-white order-2 sm:order-1 disabled:opacity-60">
          ← Back
        </button>
        <button type="button" onClick={pay} disabled={paying}
          className="px-8 py-2.5 text-sm font-semibold rounded text-white bg-brand-orange hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-60 order-1 sm:order-2">
          {paying ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><Lock className="w-4 h-4" /> Pay with saved card ({label})</>}
        </button>
      </div>
    </div>
  );
}
