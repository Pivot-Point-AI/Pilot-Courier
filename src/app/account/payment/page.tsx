'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { authApi, paymentApi } from '@/lib/api';
import { Check, Copy, CreditCard, MapPin, Pencil, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSavedCards, brandName } from '@/lib/saved-cards';
import { AddCardModal, ManageCardsModal } from './SavedCardsModals';
import { Button, EmptyState, Field, FormSection, LoadingRows, Modal, Panel, RowCard, RowCards, Select, Switch, Table, Td, Tr, inp, link } from '../_ui/kit';
import { SearchSelect } from '../_ui/SearchSelect';
import { PaymentStatus, cardText, methodName, txAmount, txDate, type Tx } from './_lib';

const CA_PROVINCES: Record<string, string> = {
  AB: 'Alberta', BC: 'British Columbia', MB: 'Manitoba', NB: 'New Brunswick', NL: 'Newfoundland and Labrador',
  NS: 'Nova Scotia', NT: 'Northwest Territories', NU: 'Nunavut', ON: 'Ontario', PE: 'Prince Edward Island',
  QC: 'Quebec', SK: 'Saskatchewan', YT: 'Yukon',
};
const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];
const COUNTRIES: Record<string, string> = { CA: 'Canada', US: 'United States' };

/** netParcel-style account number: "NPC" + digits, derived from the user id so it is stable and needs no storage. */
const accountNumber = (id?: string) => {
  const n = parseInt(String(id || '').slice(-6), 16);
  return Number.isFinite(n) ? `NPC${10000 + (n % 90000)}` : 'NPC';
};

const countryName = (c?: string) => COUNTRIES[(c || '').toUpperCase()] || c || '';

type Form = {
  company: string; firstName: string; lastName: string; invoicingEmail: string; phone: string;
  street: string; street2: string; city: string; province: string; postalCode: string; country: string; notify: boolean;
};
type Errors = Partial<Record<keyof Form, string>>;

const toForm = (u: any): Form => ({
  company: u?.company || '', firstName: u?.firstName || '', lastName: u?.lastName || '',
  invoicingEmail: u?.invoicingEmail || '', phone: u?.phone || '',
  street: u?.address?.street || '', street2: u?.address?.street2 || '', city: u?.address?.city || '',
  province: u?.address?.province || '', postalCode: u?.address?.postalCode || '', country: u?.address?.country || 'CA',
  notify: u?.settings?.notifyRecipient !== false,
});

function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.firstName.trim()) e.firstName = 'Enter your first name.';
  if (!f.phone.trim()) e.phone = 'Enter a phone number.';
  if (f.invoicingEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.invoicingEmail.trim())) e.invoicingEmail = 'Enter a valid email, like name@company.com.';
  if (!f.street.trim()) e.street = 'Enter your street address.';
  if (!f.city.trim()) e.city = 'Enter your city.';
  if (!f.province.trim()) e.province = f.country === 'US' ? 'Choose a state.' : 'Choose a province.';
  if (!f.postalCode.trim()) e.postalCode = f.country === 'US' ? 'Enter your ZIP code.' : 'Enter your postal code.';
  return e;
}

function Detail({ label, onAdd, children }: { label: string; onAdd?: () => void; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-x-6 gap-y-1 px-5 sm:px-6 py-3.5">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="text-sm text-slate-900 break-words min-w-0">
        {children || (onAdd
          ? <button type="button" onClick={onAdd} className={link}>Add</button>
          : <span className="text-slate-600">Not added</span>)}
      </dd>
    </div>
  );
}

export default function AccountPaymentPage() {
  const { user, fetchMe } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [payments, setPayments] = useState<{ card: Partial<Tx> | null; recent: Tx[] } | null>(null);
  const [paymentsFailed, setPaymentsFailed] = useState(false);
  const u: any = user;
  const saved = useSavedCards(); // saved.enabled is false unless the server has saved cards switched on
  const [cardModal, setCardModal] = useState<null | 'manage' | 'add'>(null);

  // The card shown is the one from the most recent paid shipment (last 4 digits and expiry only).
  useEffect(() => {
    let alive = true;
    paymentApi.history({ limit: 20, page: 1 })
      .then(({ data }) => { if (alive) setPayments({ card: data?.card || null, recent: (data?.transactions || []).slice(0, 5) }); })
      .catch(() => { if (alive) setPaymentsFailed(true); });
    return () => { alive = false; };
  }, []);

  const acct = accountNumber(u?.id);
  const person = `${u?.firstName || ''} ${u?.lastName || ''}`.trim();
  const name = u?.company || person;
  const addr = u?.address;
  const card = payments?.card;
  const edit = () => setEditing(true);

  const copyNumber = async () => {
    try { await navigator.clipboard.writeText(acct); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { toast.error('Could not copy the account number.'); }
  };

  if (!u) return <Panel><LoadingRows rows={6} /></Panel>;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <span aria-hidden className="w-14 h-14 rounded-full bg-[#1B2B6B] text-white text-lg font-semibold flex items-center justify-center flex-shrink-0">
            {(u.firstName?.[0] || u.email?.[0] || '').toUpperCase()}{(u.lastName?.[0] || '').toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 break-words">{name}</h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
              Account number <span className="font-medium text-slate-900 tabular-nums">{acct}</span>
              <button type="button" onClick={copyNumber} aria-label={copied ? 'Account number copied' : 'Copy account number'} title={copied ? 'Copied' : 'Copy'}
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B]">
                {copied ? <Check className="w-4 h-4 text-emerald-700" aria-hidden /> : <Copy className="w-4 h-4" aria-hidden />}
              </button>
            </p>
          </div>
        </div>
        <Button variant="primary" icon={Pencil} onClick={edit}>Edit details</Button>
      </div>

      {!addr?.street && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4">
          <MapPin className="w-5 h-5 text-amber-800 flex-shrink-0 hidden sm:block" aria-hidden />
          <p className="flex-1 text-sm text-amber-950"><span className="font-semibold">Your address is missing.</span> Add it to complete your account and billing details.</p>
          <Button onClick={edit}>Add address</Button>
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-6 items-start">
        <Panel title="Account details">
          <dl className="divide-y divide-slate-100 py-1">
            <Detail label="Contact name">{person}</Detail>
            <Detail label="Company" onAdd={edit}>{u.company}</Detail>
            <Detail label="Email">{u.email}</Detail>
            <Detail label="Invoicing email" onAdd={edit}>{u.invoicingEmail}</Detail>
            <Detail label="Phone" onAdd={edit}>{u.phone}</Detail>
            <Detail label="Address" onAdd={edit}>
              {addr?.street && (
                <address className="not-italic leading-relaxed">
                  {addr.street}{addr.street2 ? `, ${addr.street2}` : ''}<br />
                  {[addr.city, addr.province, addr.postalCode].filter(Boolean).join(', ')}<br />
                  {countryName(addr.country)}
                </address>
              )}
            </Detail>
            <Detail label="Shipment notifications">{u.settings?.notifyRecipient === false ? 'Off' : 'On. Recipients get a confirmation email'}</Detail>
          </dl>
        </Panel>

        <Panel title="Payment" action={saved.enabled ? (
          <div className="flex items-center gap-2">
            <Button onClick={() => setCardModal('manage')}>Manage</Button>
            <Button onClick={() => setCardModal('add')}>Add card</Button>
          </div>
        ) : undefined}>
          <div className="px-5 sm:px-6 py-5 space-y-5">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-9 rounded-md border border-slate-200 bg-slate-50 flex items-center justify-center flex-shrink-0"><CreditCard className="w-5 h-5 text-slate-600" aria-hidden /></span>
              {saved.defaultCard ? (
                <div className="text-sm">
                  <p className="font-medium text-slate-900 tabular-nums">{brandName(saved.defaultCard.brand)} {'\u2022\u2022\u2022\u2022'} {saved.defaultCard.last4}</p>
                  <p className="text-slate-600 tabular-nums">Saved card, expires {String(saved.defaultCard.expMonth).padStart(2, '0')}/{saved.defaultCard.expYear}</p>
                </div>
              ) : card?.cardLast4 ? (
                <div className="text-sm">
                  <p className="font-medium text-slate-900 tabular-nums">{cardText(card)}</p>
                  <p className="text-slate-600 tabular-nums">
                    Last card used{card.cardExpMonth && card.cardExpYear ? `, expires ${String(card.cardExpMonth).padStart(2, '0')}/${card.cardExpYear}` : ''}
                  </p>
                </div>
              ) : (
                <div className="text-sm">
                  <p className="font-medium text-slate-900">Card or PayPal</p>
                  <p className="text-slate-600">{payments ? 'No card used yet' : 'Choose at checkout'}</p>
                </div>
              )}
            </div>
            <p className="text-sm text-slate-600">{saved.enabled
              ? 'Cards you save are stored securely by Stripe. We never see or keep the full number.'
              : 'You enter your card at checkout each time. We keep only the last 4 digits and expiry, never the full number.'}</p>
            <dl className="pt-5 border-t border-slate-200 text-sm">
              <dt className="text-slate-600">Billing postal code</dt>
              <dd className="mt-0.5 text-slate-900">{addr?.postalCode || <button type="button" onClick={edit} className={link}>Add</button>}</dd>
            </dl>
          </div>
        </Panel>
      </div>

      <Panel className="mt-6" title="Recent payments" action={<Link href="/account/payment/history" className={`text-sm ${link}`}>View payment history</Link>}>
        {paymentsFailed ? (
          <p className="px-6 py-8 text-sm text-slate-600">Your recent payments could not be loaded. Refresh the page to try again.</p>
        ) : !payments ? <LoadingRows rows={3} /> : payments.recent.length === 0 ? (
          <EmptyState icon={Receipt} title="No payments yet" action={<Link href="/booking" className={`text-sm ${link}`}>Book a shipment</Link>}>
            Once you book a shipment, the payment shows up here.
          </EmptyState>
        ) : (
          <>
            <RowCards>
              {payments.recent.map(r => (
                <RowCard key={`${r.type}-${r.id}`} title={txAmount(r)} subtitle={r.reference} badge={<PaymentStatus status={r.status} />}
                  facts={[['Date', txDate(r.date)], ['Paid with', cardText(r) || methodName(r.method)]]} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table columns={['Date', 'Reference', 'Paid with', 'Status', { label: 'Amount', right: true }]}>
                {payments.recent.map(r => (
                  <Tr key={`${r.type}-${r.id}`}>
                    <Td nowrap>{txDate(r.date)}</Td>
                    <Td strong>{r.reference}</Td>
                    <Td nowrap>{cardText(r) || methodName(r.method)}</Td>
                    <Td><PaymentStatus status={r.status} /></Td>
                    <Td right strong nowrap>{txAmount(r)}</Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </>
        )}
      </Panel>

      {saved.enabled && cardModal === 'manage' && (
        <ManageCardsModal cards={saved.cards} onClose={() => setCardModal(null)} onChanged={saved.reload} onAdd={() => setCardModal('add')} />
      )}
      {saved.enabled && cardModal === 'add' && (
        <AddCardModal onClose={() => setCardModal(null)} onSaved={() => { void saved.reload(); }} />
      )}

      {editing && <EditDetails user={u} acct={acct} onClose={() => setEditing(false)} onSaved={fetchMe} />}
    </>
  );
}

function EditDetails({ user, acct, onClose, onSaved }: { user: any; acct: string; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState<Form>(() => toForm(user));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  const f = (field: keyof Form, value: string | boolean) => {
    setForm(p => ({ ...p, [field]: value, ...(field === 'country' ? { province: '' } : {}) }));
    setErrors(p => ({ ...p, [field]: undefined }));
  };

  const save = async () => {
    const problems = validate(form);
    setErrors(problems);
    if (Object.keys(problems).length) {
      // After the messages are on screen, take the person to the first field that needs attention.
      setTimeout(() => body.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    setSaving(true);
    try {
      await authApi.updateFullProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        company: form.company,
        invoicingEmail: form.invoicingEmail.trim(),
        address: { street: form.street, street2: form.street2, city: form.city, province: form.province, postalCode: form.postalCode, country: form.country },
      });
      if (form.notify !== (user?.settings?.notifyRecipient !== false)) await authApi.updateSettings({ notifyRecipient: form.notify });
      await onSaved();
      toast.success('Account updated.');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Your changes could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const us = form.country === 'US';
  const text = (field: Exclude<keyof Form, 'notify'>, props: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    (a: object) => <input className={inp} value={form[field]} onChange={e => f(field, e.target.value)} {...props} {...a} />;

  return (
    <Modal title="Edit account details" description={`Account ${acct}`} size="lg" busy={saving} onClose={onClose} onSubmit={save} footer={<>
      <Button onClick={onClose} disabled={saving}>Cancel</Button>
      <Button type="submit" variant="primary" busy={saving}>Save changes</Button>
    </>}>
      <div ref={body} className="divide-y divide-slate-200 space-y-6">
        <FormSection title="Contact">
          <Field label="First name" required error={errors.firstName}>{text('firstName', { autoComplete: 'given-name' })}</Field>
          <Field label="Last name">{text('lastName', { autoComplete: 'family-name' })}</Field>
          <Field label="Company" hint="Optional. Shown as your account name.">{text('company', { autoComplete: 'organization', maxLength: 120 })}</Field>
          <Field label="Phone" required error={errors.phone}>{text('phone', { type: 'tel', autoComplete: 'tel' })}</Field>
          <Field label="Email" hint="This is your sign-in email and can't be changed here.">
            {a => <input className={inp} value={user?.email || ''} disabled {...a} />}
          </Field>
          <Field label="Invoicing email" error={errors.invoicingEmail} hint="Optional. For a separate accounts or billing contact.">{text('invoicingEmail', { type: 'email', maxLength: 254 })}</Field>
        </FormSection>

        <FormSection title="Address">
          <Field label="Country" required>
            {a => (
              <Select value={form.country} onChange={e => f('country', e.target.value)} autoComplete="country" {...a}>
                {!COUNTRIES[form.country] && <option value={form.country}>{form.country}</option>}
                {Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            )}
          </Field>
          <Field label={us ? 'ZIP code' : 'Postal code'} required error={errors.postalCode}>{text('postalCode', { autoComplete: 'postal-code', maxLength: 20 })}</Field>
          <Field label="Address line 1" required error={errors.street}>{text('street', { autoComplete: 'address-line1', maxLength: 200 })}</Field>
          <Field label="Address line 2" hint="Suite, unit or floor (optional)">{text('street2', { autoComplete: 'address-line2', maxLength: 200 })}</Field>
          <Field label="City" required error={errors.city}>{text('city', { autoComplete: 'address-level2', maxLength: 100 })}</Field>
          <Field label={us ? 'State' : 'Province'} required error={errors.province}>
            {a => us || form.country === 'CA' ? (
              <SearchSelect noun={us ? 'state' : 'province'} value={form.province} onChange={v => f('province', v)} {...a}
                options={us ? US_STATES.map(s => ({ value: s, label: s })) : Object.entries(CA_PROVINCES).map(([value, label]) => ({ value, label }))} />
            ) : <input className={inp} value={form.province} onChange={e => f('province', e.target.value)} maxLength={50} {...a} />}
          </Field>
        </FormSection>

        <div className="pt-6">
          <Switch checked={form.notify} onChange={v => f('notify', v)} label="Shipment notifications" hint="Email the recipient a shipping confirmation when you book." />
        </div>
      </div>
    </Modal>
  );
}
