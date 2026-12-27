'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Layers, Loader2, Package, Settings2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';
import { useT, type I18nKey } from '@/lib/i18n';
import { useSettingsForForm, type UserSettings } from '@/lib/user-settings';
import { useSavedCards } from '@/lib/saved-cards';

type Option = { value: string | boolean; label: I18nKey | 'english' | 'francais' };
type Row = { key: keyof UserSettings; label: I18nKey; options: [Option, Option] };

// Same ten rows, in the same order, as netParcel's System Settings page.
const ROWS: Row[] = [
  { key: 'language', label: 'language', options: [{ value: 'en', label: 'english' }, { value: 'fr', label: 'francais' }] },
  { key: 'showSteps', label: 'showSteps', options: [{ value: true, label: 'yes' }, { value: false, label: 'noSteps' }] },
  { key: 'defaultPage', label: 'defaultPage', options: [{ value: 'quote', label: 'quickQuote' }, { value: 'booking', label: 'rateShip' }] },
  { key: 'notifyRecipient', label: 'notify', options: [{ value: true, label: 'notifyYes' }, { value: false, label: 'notifyNo' }] },
  { key: 'unit', label: 'unit', options: [{ value: 'metric', label: 'metric' }, { value: 'imperial', label: 'imperial' }] },
  { key: 'labelSize', label: 'labelSize', options: [{ value: '4x6', label: 'label4x6' }, { value: 'letter', label: 'labelLetter' }] },
  { key: 'shopifyDutiesTaxes', label: 'shopify', options: [{ value: true, label: 'yes' }, { value: false, label: 'no' }] },
  { key: 'skipPayment', label: 'skipPayment', options: [{ value: true, label: 'yes' }, { value: false, label: 'no' }] },
  { key: 'addressValidation', label: 'addressValidation', options: [{ value: true, label: 'enabled' }, { value: false, label: 'disabled' }] },
  { key: 'showRetailPrices', label: 'retail', options: [{ value: true, label: 'yes' }, { value: false, label: 'no' }] },
];

// The two language names are not translated: each is shown in its own language, as netParcel does.
const LANGUAGE_NAMES: Record<string, string> = { english: 'English', francais: 'Français' };

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2';
const saveBtn = `inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-[#00529B] hover:bg-[#00417c] active:bg-[#003566] text-white text-sm font-semibold transition-colors disabled:opacity-60 ${FOCUS}`;

export default function SettingsPage() {
  const router = useRouter();
  const t = useT();
  const { isAuthenticated, authReady, setSettings } = useAuthStore();
  const saved = useSettingsForForm();
  const [form, setForm] = useState<UserSettings>(saved);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const savedCards = useSavedCards(); // enabled stays false unless the server has saved cards switched on

  useEffect(() => {
    if (authReady && !isAuthenticated) router.replace('/auth/login?next=/settings');
  }, [authReady, isAuthenticated, router]);

  // Show what the server holds once it arrives, unless the person has already started changing things.
  useEffect(() => { if (!dirty) setForm(saved); }, [saved, dirty]);

  const set = (key: keyof UserSettings, value: string | boolean) => {
    setDirty(true);
    setForm(p => ({ ...p, [key]: value }));
  };

  const save = async () => {
    if (!useAuthStore.getState().isAuthenticated) { router.replace('/auth/login?next=/settings'); return; }
    setSaving(true);
    try {
      const { data } = await authApi.updateSettings(form);
      setSettings(data.settings);
      setDirty(false);
      toast.success(t('saved'));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || t('saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const optionLabel = (o: Option) => (o.label === 'english' || o.label === 'francais' ? LANGUAGE_NAMES[o.label] : t(o.label));

  const changed = (k: keyof UserSettings) => form[k] !== saved[k];
  const changes = ROWS.filter(r => changed(r.key)).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="h-20 shrink-0" aria-hidden="true" />{/* clears the navbar */}

      {/* Single / Bulk switch, as on netParcel's settings page */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-2 gap-2">
          <Link href="/booking" className={`inline-flex items-center justify-center gap-2 h-10 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 transition-colors ${FOCUS}`}>
            <Package className="w-4 h-4 text-slate-500" aria-hidden /> {t('singleShipment')}
          </Link>
          <Link href="/booking/bulk" className={`inline-flex items-center justify-center gap-2 h-10 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 transition-colors ${FOCUS}`}>
            <Layers className="w-4 h-4 text-slate-500" aria-hidden /> {t('bulkShipping')} <span className="text-xs font-medium text-slate-500">(beta)</span>
          </Link>
        </div>
      </div>

      <main className="flex-1 px-4 sm:px-6 py-8 sm:py-10">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex w-11 h-11 items-center justify-center rounded-xl bg-[#e8f0fb] text-[#00529B]"><Settings2 className="w-5 h-5" aria-hidden /></span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('systemSettings')}</h1>
          </div>

          <section className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-100">
            {ROWS.map(row => (
              <SettingRow key={row.key} row={row} value={form[row.key]} changed={changed(row.key)} onChange={set} label={optionLabel} t={t}
                note={row.key === 'skipPayment' && savedCards.enabled && savedCards.loaded && !savedCards.defaultCard ? t('skipPaymentNoCard') : undefined} />
            ))}
          </section>

          <div className="mt-6 flex justify-end">
            <button onClick={save} disabled={saving} className={saveBtn}>
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" aria-hidden /> {t('saving')}</> : t('save')}
            </button>
          </div>
        </div>
      </main>

      {/* While something is changed and not saved, Save stays in reach wherever the page is scrolled. */}
      {dirty && changes > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 pointer-events-none">
          <div role="status" className="pointer-events-auto flex items-center gap-3 sm:gap-4 rounded-xl bg-slate-900 text-white pl-4 pr-2 py-2 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.55)] animate-modal-in motion-reduce:animate-none">
            <span className="flex items-center gap-2 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-orange-400" aria-hidden />
              {t('unsavedChanges')} <span className="tabular-nums text-slate-300">({changes})</span>
            </span>
            <button onClick={save} disabled={saving}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : null} {saving ? t('saving') : t('save')}
            </button>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}

/** One setting: its name, then the two choices as a segmented switch (real radio buttons underneath, so arrow keys work). */
function SettingRow({ row, value, changed, note, onChange, label, t }: {
  row: Row; value: string | boolean; changed: boolean; note?: string; onChange: (k: keyof UserSettings, v: string | boolean) => void;
  label: (o: Option) => string; t: (k: I18nKey) => string;
}) {
  return (
    <div className={`px-5 sm:px-6 py-4 transition-colors ${changed ? 'bg-amber-50/60' : ''}`}>
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] items-center gap-x-6 gap-y-2.5">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
          {t(row.label)}
          {changed && <span className="w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0" aria-hidden />}
        </div>
        <div role="radiogroup" aria-label={t(row.label)} className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          {row.options.map(o => (
            <label key={String(o.value)}
              className="relative flex items-center justify-center text-center min-h-[2.5rem] px-3 py-1.5 rounded-md text-sm text-slate-600 cursor-pointer select-none transition-[background-color,color,box-shadow] hover:text-slate-900 has-[:checked]:bg-white has-[:checked]:text-[#00529B] has-[:checked]:font-semibold has-[:checked]:shadow-[0_1px_3px_rgba(15,23,42,0.12)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#00529B]">
              <input type="radio" name={row.key} checked={value === o.value} onChange={() => onChange(row.key, o.value)} className="sr-only" />
              {label(o)}
            </label>
          ))}
        </div>
      </div>
      {note && <p className="mt-2.5 sm:ml-auto sm:w-[55%] rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-[13px] text-amber-900">{note}</p>}
    </div>
  );
}
