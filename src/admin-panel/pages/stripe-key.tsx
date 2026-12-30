'use client';
import { useEffect, useState } from 'react';
import { adminApi, apiMessage } from '@/admin-panel/lib/api';
import { PageHeader } from '@/admin-panel/components/ui';

// Write-only: the key is sent once and then forgotten. The server has no way to show it again.
export default function StripeKey() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // The server refuses everyone but the owner; this only decides what to show.
  useEffect(() => {
    adminApi.stripeKeyAccess().then(r => setAllowed(r.data?.allowed === true)).catch(() => setAllowed(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !key.trim()) return;
    setBusy(true); setError('');
    try {
      await adminApi.saveStripeKey(key.trim());
      setKey('');
      setSaved(true);
    } catch (err) {
      setError(apiMessage(err, 'Not saved. Please try again.'));
    } finally { setBusy(false); }
  };

  if (allowed === null) return null;
  if (!allowed) return <p role="alert" className="text-lg font-semibold text-slate-700">Only the owner can open this page.</p>;
  if (saved) return <p role="status" className="text-lg font-semibold text-emerald-700">Saved.</p>;

  return (
    <>
      <PageHeader title="Stripe key" />
      <form onSubmit={save} autoComplete="off" className="card p-5 max-w-xl">
        <label htmlFor="stripe-key" className="block text-sm font-semibold text-slate-700 mb-2">Paste the new secret key</label>
        {/* A text box drawn as dots, not a password box: browsers then neither fill in the login password nor offer to
            store the key. Spell check is off because some browsers send that text to a server. */}
        <input id="stripe-key" type="text" className="input h-11" style={{ WebkitTextSecurity: 'disc' } as React.CSSProperties}
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} data-1p-ignore data-lpignore="true"
          value={key} onChange={e => { setKey(e.target.value); setError(''); }} />
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn btn-primary h-11 px-6 mt-4 w-full sm:w-auto" disabled={busy || !key.trim()}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
    </>
  );
}
