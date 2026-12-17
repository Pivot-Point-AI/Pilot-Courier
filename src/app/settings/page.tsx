'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';
import { useT, type I18nKey } from '@/lib/i18n';
import { useSettingsForForm, type UserSettings } from '@/lib/user-settings';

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
  // "Skip payment confirmation" is rendered separately below (always No, locked).
  { key: 'addressValidation', label: 'addressValidation', options: [{ value: true, label: 'enabled' }, { value: false, label: 'disabled' }] },
  { key: 'showRetailPrices', label: 'retail', options: [{ value: true, label: 'yes' }, { value: false, label: 'no' }] },
];

// The two language names are not translated: each is shown in its own language, as netParcel does.
const LANGUAGE_NAMES: Record<string, string> = { english: 'English', francais: 'Français' };

const radio = 'w-[18px] h-[18px] accent-[#0a5f93] cursor-pointer disabled:cursor-not-allowed';
const rowCls = 'grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.1fr)] items-center gap-x-6 gap-y-2 py-5 border-t border-gray-200';

export default function SettingsPage() {
  const router = useRouter();
  const t = useT();
  const { isAuthenticated, authReady, setSettings } = useAuthStore();
  const saved = useSettingsForForm();
  const [form, setForm] = useState<UserSettings>(saved);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#f5f6f8] flex flex-col pt-20">
      <Navbar />

      {/* Single / Bulk bar, as on netParcel's settings page */}
      <div className="bg-[#343a40]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 text-center">
          <Link href="/booking" className="py-3.5 text-xs font-bold text-white">{t('singleShipment')}</Link>
          <Link href="/booking/bulk" className="py-3.5 text-xs font-bold text-white/70 hover:text-white">{t('bulkShipping')} (beta)</Link>
        </div>
      </div>

      <main className="flex-1 px-4 py-0">
        <div className="max-w-5xl mx-auto bg-white px-6 sm:px-5 pt-8 pb-10">
          <h1 className="text-lg text-gray-800 mb-5">{t('systemSettings')}</h1>

          {ROWS.slice(0, 7).map(row => <SettingRow key={row.key} row={row} value={form[row.key]} onChange={set} label={optionLabel} t={t} />)}

          {/* Skip payment confirmation: locked to "No", like netParcel with 3D Secure on */}
          <div className={rowCls}>
            <div className="text-sm text-gray-600">
              {t('skipPayment')}
              <p className="text-xs text-gray-600 mt-3">{t('skipPaymentNote')}</p>
            </div>
            <label className="flex items-center gap-3 text-sm text-gray-500">
              <input type="radio" name="skipPayment" disabled className={radio} /> {t('yes')}
            </label>
            <label className="flex items-center gap-3 text-sm text-gray-500">
              <input type="radio" name="skipPayment" checked readOnly disabled className={radio} /> {t('no')}
            </label>
          </div>

          {ROWS.slice(7).map(row => <SettingRow key={row.key} row={row} value={form[row.key]} onChange={set} label={optionLabel} t={t} />)}
          <div className="border-t border-gray-200" />

          <button
            onClick={save}
            disabled={saving}
            className="mt-6 inline-flex items-center gap-2 bg-[#0a5f93] hover:bg-[#084c76] text-white text-sm font-bold px-5 py-3 rounded disabled:opacity-60"
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> {t('saving')}</> : t('save')}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function SettingRow({ row, value, onChange, label, t }: {
  row: Row; value: string | boolean; onChange: (k: keyof UserSettings, v: string | boolean) => void;
  label: (o: Option) => string; t: (k: I18nKey) => string;
}) {
  return (
    <div className={rowCls} role="radiogroup" aria-label={t(row.label)}>
      <div className="text-sm text-gray-600">{t(row.label)}</div>
      {row.options.map(o => (
        <label key={String(o.value)} className="flex items-center gap-3 text-sm text-gray-600 cursor-pointer">
          <input type="radio" name={row.key} checked={value === o.value} onChange={() => onChange(row.key, o.value)} className={radio} />
          {label(o)}
        </label>
      ))}
    </div>
  );
}
