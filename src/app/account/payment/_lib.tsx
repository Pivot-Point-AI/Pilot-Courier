// How a payment is written out, shared by the Account / Payment page and the payment history.
import { Pill } from '../_ui/kit';

export type Tx = { type: 'shipment' | 'invoice'; id: string; reference: string; shipmentNumber: string; date: string; method?: string; amount: number; currency: string; status: string; cardBrand?: string; cardLast4?: string; cardExpMonth?: number; cardExpYear?: number };

export const methodName = (m?: string) => (m === 'stripe' ? 'Stripe' : m === 'paypal' ? 'PayPal' : m || '');
export const cardText = (r: Partial<Tx>) => (r.cardLast4 ? `${r.cardBrand ? r.cardBrand.charAt(0).toUpperCase() + r.cardBrand.slice(1) + ' ' : ''}\u2022\u2022\u2022\u2022 ${r.cardLast4}` : '');
export const expText = (r: Partial<Tx>) => (r.cardExpMonth && r.cardExpYear ? `${String(r.cardExpMonth).padStart(2, '0')}/${r.cardExpYear}` : '');
export const txAmount = (r: Tx) => `$${r.amount.toFixed(2)} ${r.currency}`;
export const txDate = (d: string) => new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });

export function PaymentStatus({ status }: { status: string }) {
  const s = String(status || '').toLowerCase();
  return <Pill tone={/refund/.test(s) ? 'gray' : /paid|complete|succe/.test(s) ? 'green' : 'amber'}>{status}</Pill>;
}
