'use client';
import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, Eye, EyeOff, Loader2, Lock, Package } from 'lucide-react';
import { shipmentApi, type ClaimProof } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { clearGuestSession, clearRecovery, splitName, type GuestContact } from '@/lib/guest';

type Stage = 'form' | 'claiming' | 'done' | 'failed';
type Mode = 'register' | 'signin';

interface Props {
  shipmentId: string;
  proof: ClaimProof;
  shipmentNumber?: string;
  trackingNumber?: string;
  /** What we already know from the booking, used to pre-fill the sign-up form. */
  contact?: Partial<GuestContact>;
}

const field = 'w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-brand-navy focus:ring-1 focus:ring-brand-navy';

const saveFile = (dataUrl: string, filename: string) => {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
};
const safeName = (value: string) => value.replace(/[^\w.-]+/g, '_');

/**
 * "Payment received" for a guest. The label stays locked until the shipment is attached to an account:
 * the customer creates one (or signs in), we attach the shipment, and only then does the server release the files.
 */
export function GuestClaimPanel({ shipmentId, proof, shipmentNumber, trackingNumber, contact }: Props) {
  const { isAuthenticated, register, login } = useAuthStore();
  const initialName = splitName(contact?.name || '');
  const [mode, setMode] = useState<Mode>('register');
  const [stage, setStage] = useState<Stage>('form');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: initialName.firstName, lastName: initialName.lastName,
    email: contact?.email || '', phone: contact?.phone || '', password: '',
  });
  const [number, setNumber] = useState(shipmentNumber || '');
  const [label, setLabel] = useState('');
  const [documents, setDocuments] = useState<{ name: string; document: string }[]>([]);
  const [labelMissing, setLabelMissing] = useState(false);

  const set = (name: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [name]: e.target.value }));

  // Attach the shipment to the signed-in account, then fetch what the server now releases.
  const claimAndLoad = async () => {
    setStage('claiming');
    setError('');
    try {
      const { data } = await shipmentApi.claim(shipmentId, proof);
      if (data.shipmentNumber) setNumber(data.shipmentNumber);
      // The booking secret has done its job; nothing in this browser can claim this shipment again.
      clearGuestSession();
      clearRecovery();
      try {
        const [labelResult, docsResult] = await Promise.allSettled([shipmentApi.downloadLabel(shipmentId), shipmentApi.downloadDocuments(shipmentId)]);
        if (labelResult.status === 'fulfilled' && labelResult.value.data?.label) setLabel(labelResult.value.data.label);
        else setLabelMissing(true);
        if (docsResult.status === 'fulfilled') setDocuments(docsResult.value.data?.documents || []);
      } catch { setLabelMissing(true); }
      setStage('done');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'We could not attach this shipment to your account. Please try again.');
      setStage('failed');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (form.password.length < 8) { setError('Choose a password of at least 8 characters.'); return; }
    setStage('claiming');
    try {
      if (mode === 'register') {
        await register({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      } else {
        await login(form.email.trim(), form.password);
      }
    } catch (err: any) {
      const message: string = err?.response?.data?.message || (mode === 'register' ? 'We could not create your account.' : 'We could not sign you in.');
      setStage('form');
      if (mode === 'register' && /already exists/i.test(message)) {
        setMode('signin');
        setForm(p => ({ ...p, password: '' }));
        setNotice('This email already has an account. Enter your password to sign in and attach this shipment to it.');
        return;
      }
      setError(message);
      return;
    }
    await claimAndLoad();
  };

  // ── Done: the label is released ────────────────────────────────────────────
  if (stage === 'done') {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-9 h-9 text-green-500" />
        </div>
        <h2 className="text-xl font-bold text-brand-navy mb-1">Your label is ready</h2>
        <p className="text-gray-500 text-sm mb-1">Shipment: <span className="font-mono font-semibold text-brand-navy">{number}</span></p>
        {trackingNumber && <p className="text-gray-500 text-sm mb-1">Tracking: <span className="font-mono font-semibold text-brand-orange">{trackingNumber}</span></p>}
        <p className="text-xs text-gray-400 mb-5">We also emailed the label to your account address. It stays available in your account.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          {label && (
            <button onClick={() => saveFile(label, `label-${safeName(trackingNumber || number)}.pdf`)} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded text-white bg-brand-navy hover:bg-brand-navy/90 transition-all">
              <Download className="w-4 h-4" /> Download Label (PDF)
            </button>
          )}
          {documents.map((d, i) => (
            <button key={i} onClick={() => saveFile(d.document, `${safeName(d.name)}-${safeName(number)}.pdf`)} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded border border-brand-navy text-brand-navy hover:bg-brand-navy/5 transition-all">
              <Download className="w-4 h-4" /> {d.name.replace(/_/g, ' ')}
            </button>
          ))}
          {trackingNumber && (
            <Link href={`/track?number=${encodeURIComponent(trackingNumber)}`} className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded border border-gray-300 text-gray-600 hover:border-brand-navy hover:text-brand-navy transition-all">
              Track Shipment
            </Link>
          )}
        </div>
        {labelMissing && !label && (
          <p className="mt-4 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2">
            Your shipment is in your account, but the label is not ready yet. Open it from your account in a few minutes, or contact us if it does not appear.
          </p>
        )}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <Link href="/account/shipments" className="text-sm text-brand-orange hover:underline">Open my shipments</Link>
        </div>
      </div>
    );
  }

  const busy = stage === 'claiming';

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="bg-green-50 border-b border-green-100 px-6 py-5 flex items-start gap-3">
        <CheckCircle2 className="w-7 h-7 text-green-500 flex-shrink-0 mt-0.5" />
        <div>
          <h2 className="text-lg font-bold text-brand-navy">Payment received</h2>
          <p className="text-sm text-gray-600">
            Your shipment is booked.
            {number && <> Shipment <span className="font-mono font-semibold text-brand-navy">{number}</span>.</>}
            {trackingNumber && <> Tracking <span className="font-mono font-semibold text-brand-orange">{trackingNumber}</span>.</>}
          </p>
          <p className="text-xs text-gray-400 mt-1">We emailed you a receipt.</p>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 mb-1">
          <Lock className="w-4 h-4 text-brand-navy" />
          <h3 className="font-semibold text-gray-800">Unlock your shipping label</h3>
        </div>
        <p className="text-sm text-gray-500 mb-5">
          {isAuthenticated
            ? 'You are signed in. Add this shipment to your account to get your label and documents.'
            : 'Your label is released to the account that owns this shipment. Create a free account to continue; it only takes a password.'}
        </p>

        {error && <p role="alert" className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>}
        {notice && <p role="status" className="mb-4 text-sm text-blue-800 bg-blue-50 border border-blue-200 rounded px-3 py-2">{notice}</p>}

        {isAuthenticated ? (
          <button onClick={claimAndLoad} disabled={busy} className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold rounded text-white bg-brand-orange hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
            {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Attaching…</> : <><Package className="w-4 h-4" /> Add to my account &amp; get my label</>}
          </button>
        ) : (
          <form onSubmit={submit} className="space-y-3" noValidate={false}>
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="claim-first" className="block text-xs font-medium text-gray-600 mb-1">First name</label>
                  <input id="claim-first" className={field} value={form.firstName} onChange={set('firstName')} autoComplete="given-name" required />
                </div>
                <div>
                  <label htmlFor="claim-last" className="block text-xs font-medium text-gray-600 mb-1">Last name</label>
                  <input id="claim-last" className={field} value={form.lastName} onChange={set('lastName')} autoComplete="family-name" required />
                </div>
              </div>
            )}
            <div>
              <label htmlFor="claim-email" className="block text-xs font-medium text-gray-600 mb-1">Email</label>
              <input id="claim-email" type="email" className={field} value={form.email} onChange={set('email')} autoComplete="email" required />
            </div>
            {mode === 'register' && (
              <div>
                <label htmlFor="claim-phone" className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                <input id="claim-phone" type="tel" className={field} value={form.phone} onChange={set('phone')} autoComplete="tel" required />
              </div>
            )}
            <div>
              <label htmlFor="claim-password" className="block text-xs font-medium text-gray-600 mb-1">{mode === 'register' ? 'Choose a password' : 'Password'}</label>
              <div className="relative">
                <input id="claim-password" type={showPassword ? 'text' : 'password'} className={`${field} pr-10`} value={form.password} onChange={set('password')}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength={8} maxLength={128} placeholder="At least 8 characters" required />
                <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={busy} className="w-full px-6 py-3 text-sm font-semibold rounded text-white bg-brand-orange hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
              {busy ? <><Loader2 className="w-4 h-4 animate-spin" /> Please wait…</> : mode === 'register' ? 'Create account & get my label' : 'Sign in & get my label'}
            </button>

            <p className="text-center text-sm text-gray-500">
              {mode === 'register' ? (
                <>Already have an account?{' '}
                  <button type="button" onClick={() => { setMode('signin'); setError(''); setNotice(''); }} className="text-brand-orange font-semibold hover:underline">Sign in instead</button></>
              ) : (
                <>New here?{' '}
                  <button type="button" onClick={() => { setMode('register'); setError(''); setNotice(''); }} className="text-brand-orange font-semibold hover:underline">Create an account</button></>
              )}
            </p>
            {mode === 'register' && (
              <p className="text-center text-xs text-gray-400">
                By creating an account you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
