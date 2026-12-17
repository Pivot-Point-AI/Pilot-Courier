'use client';
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js';

export function PayPalPaymentForm({ clientId, amount, currency, orderId, onApprove, onBack, onError }: {
  clientId: string; amount: number; currency: string; orderId: string;
  onApprove: (orderId: string) => Promise<void>; onBack: () => void; onError: () => void;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
      <p className="font-semibold text-brand-navy">Total charge: ${amount.toFixed(2)} {currency}</p>
      <p className="text-sm text-gray-600">Pay securely with PayPal. A same-day cancellation before any label is produced is refunded automatically; other refund requests are reviewed by our team under our cancellation policy.</p>
      <PayPalScriptProvider options={{ clientId, currency, intent: 'capture', components: 'buttons', disableFunding: 'card,credit,paylater,venmo' }}>
        <PayPalButtons fundingSource="paypal" createOrder={async () => orderId}
          onApprove={async data => { await onApprove(data.orderID); }} onError={onError} />
      </PayPalScriptProvider>
      <button type="button" onClick={onBack} className="text-sm text-brand-orange hover:underline">Back to review</button>
    </div>
  );
}
