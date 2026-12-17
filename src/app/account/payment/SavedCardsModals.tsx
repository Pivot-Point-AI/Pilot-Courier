'use client';
import { useEffect, useState } from 'react';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentApi, type SavedCard } from '@/lib/api';
import { brandName } from '@/lib/saved-cards';
import { getStripePromise } from '@/app/booking/_lib/stripe';
import { Button, Modal } from '../_ui/kit';

/** Add a card: Stripe collects the details in its own fields and saves them with Stripe. Nothing sensitive reaches our server. */
export function AddCardModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [clientSecret, setClientSecret] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    paymentApi.cardSetup()
      .then(({ data }) => { if (alive) setClientSecret(data.clientSecret); })
      .catch((err: any) => { if (alive) { setFailed(true); toast.error(err?.response?.data?.message || 'Could not start adding a card.'); } });
    return () => { alive = false; };
  }, []);

  if (clientSecret) {
    return (
      <Elements stripe={getStripePromise()} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
        <AddCardDialog onClose={onClose} onSaved={onSaved} />
      </Elements>
    );
  }
  return (
    <Modal title="Add a card" onClose={onClose} footer={<Button onClick={onClose}>Close</Button>}>
      {failed ? <p className="text-sm text-slate-600">We could not start adding a card. Please close this window and try again.</p>
        : <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-slate-400" aria-label="Loading" /></div>}
    </Modal>
  );
}

function AddCardDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!stripe || !elements) return;
    setSaving(true);
    const { error, setupIntent } = await stripe.confirmSetup({ elements, redirect: 'if_required' });
    setSaving(false);
    if (error) { toast.error(error.message || 'The card could not be saved.'); return; }
    if (setupIntent?.status === 'succeeded') { toast.success('Card saved.'); onSaved(); onClose(); }
    else toast.error('The card could not be saved. Please try again.');
  };

  return (
    <Modal title="Add a card" description="Nothing is charged now." busy={saving} onClose={onClose} onSubmit={submit} footer={<>
      <Button onClick={onClose} disabled={saving}>Cancel</Button>
      <Button type="submit" variant="primary" busy={saving} disabled={!stripe}>Save card</Button>
    </>}>
      <PaymentElement />
      <p className="mt-4 text-xs text-slate-600">Your card is stored securely by Stripe. We never see or keep the full number.</p>
    </Modal>
  );
}

/** Manage cards: choose the default and remove cards. */
export function ManageCardsModal({ cards, onClose, onChanged, onAdd }: { cards: SavedCard[]; onClose: () => void; onChanged: () => Promise<void> | void; onAdd: () => void }) {
  const [busy, setBusy] = useState('');

  const run = async (id: string, action: () => Promise<unknown>, done: string) => {
    setBusy(id);
    try { await action(); await onChanged(); toast.success(done); }
    catch (err: any) { toast.error(err?.response?.data?.message || 'That did not work. Please try again.'); }
    finally { setBusy(''); }
  };

  return (
    <Modal title="Manage cards" busy={!!busy} onClose={onClose} footer={<>
      <Button onClick={onAdd} disabled={!!busy}>Add a card</Button>
      <Button variant="primary" onClick={onClose} disabled={!!busy}>Done</Button>
    </>}>
      {cards.length === 0 ? <p className="text-sm text-slate-600">No cards saved yet.</p> : (
        <ul className="divide-y divide-slate-200">
          {cards.map(c => (
            <li key={c.id} className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-medium text-slate-900 tabular-nums">{brandName(c.brand)} {'\u2022\u2022\u2022\u2022'} {c.last4}{c.isDefault && <span className="ml-2 text-xs font-normal text-[#00529B]">Default</span>}</p>
                <p className="text-slate-600 tabular-nums">Expires {String(c.expMonth).padStart(2, '0')}/{c.expYear}</p>
              </div>
              <div className="flex items-center gap-2">
                {!c.isDefault && <Button disabled={!!busy} onClick={() => run(c.id, () => paymentApi.setDefaultCard(c.id), 'Default card updated.')}>Make default</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
