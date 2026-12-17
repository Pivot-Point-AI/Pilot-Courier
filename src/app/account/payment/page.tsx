'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { authApi, paymentApi } from '@/lib/api';
import { Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const inp = 'w-full border border-gray-300 rounded-sm px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-[#00529B] bg-white';
const lbl = 'block text-sm text-gray-700 pt-2';
const grayBtn = 'px-4 py-1.5 text-xs font-semibold rounded-sm bg-gray-300 text-white';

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
const provinceName = (p?: string) => CA_PROVINCES[(p || '').toUpperCase()] || p || '';

export default function AccountPaymentPage() {
  const { user, fetchMe } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [card, setCard] = useState<{ cardBrand?: string; cardLast4?: string; cardExpMonth?: number; cardExpYear?: number } | null>(null);
  const u: any = user;

  // Display-only card details from the most recent paid shipment; a failure just leaves the row blank.
  useEffect(() => {
    let alive = true;
    paymentApi.history({ limit: 20, page: 1 }).then(({ data }) => { if (alive) setCard(data?.card || null); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const [form, setForm] = useState({
    company: '', firstName: '', lastName: '', invoicingEmail: '', phone: '',
    street: '', street2: '', city: '', province: '', postalCode: '', country: 'CA', notify: 'On',
  });

  const fillForm = () => {
    if (!u) return;
    setForm({
      company: u.company || '',
      firstName: u.firstName || '',
      lastName: u.lastName || '',
      invoicingEmail: u.invoicingEmail || '',
      phone: u.phone || '',
      street: u.address?.street || '',
      street2: u.address?.street2 || '',
      city: u.address?.city || '',
      province: u.address?.province || '',
      postalCode: u.address?.postalCode || '',
      country: u.address?.country || 'CA',
      notify: u.settings?.notifyRecipient === false ? 'Off' : 'On',
    });
  };

  useEffect(() => { if (!editing) fillForm(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user, editing]);

  const f = (field: string, value: string) => setForm(p => ({ ...p, [field]: value }));

  const handleSave = async () => {
    if (!form.firstName.trim() || !form.phone.trim() || !form.street.trim() || !form.city.trim() || !form.province.trim() || !form.postalCode.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      await authApi.updateFullProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        company: form.company,
        invoicingEmail: form.invoicingEmail,
        address: { street: form.street, street2: form.street2, city: form.city, province: form.province, postalCode: form.postalCode, country: form.country },
      });
      const notifyNow = form.notify === 'On';
      if (notifyNow !== (u?.settings?.notifyRecipient !== false)) await authApi.updateSettings({ notifyRecipient: notifyNow });
      await fetchMe();
      toast.success('Account updated.');
      setEditing(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update.');
    } finally {
      setSaving(false);
    }
  };

  const acct = accountNumber(u?.id);
  const name = u?.company || `${u?.firstName || ''} ${u?.lastName || ''}`.trim();
  const addr = u?.address;
  const states = form.country === 'US' ? US_STATES : null;

  return (
    <div className="bg-white border border-gray-200 px-6 py-6">
      <h1 className="text-xl text-gray-800 pb-4 border-b border-gray-200">Account / Payment</h1>
      <h2 className="text-lg text-gray-600 py-6">{name} | Account #: {acct}</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* My Account Details */}
        <div className="border border-gray-200 rounded-lg bg-[#fafbfc] px-6 py-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-200">
            <div className="flex items-center gap-2 text-base text-gray-700"><span className="text-[#c0392b]">&#128100;</span> My Account Details</div>
            <button onClick={() => setEditing(true)} className={`${grayBtn} hover:bg-gray-400`}>Edit</button>
          </div>
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="font-semibold text-gray-800 mb-1">Contact Details</p>
              <p className="text-gray-500">{u?.firstName}</p>
              <p className="text-gray-500 break-all">{u?.email}</p>
              <p className="text-gray-500">Phone : {u?.phone || ''}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">Address</p>
              {addr?.street ? (
                <>
                  <p className="text-gray-500">{addr.street}{addr.street2 ? `, ${addr.street2}` : ''}</p>
                  <p className="text-gray-500">{addr.city} , {addr.province}</p>
                  <p className="text-gray-500">{countryName(addr.country)} , {addr.postalCode}</p>
                </>
              ) : <p className="text-gray-400">No address on file</p>}
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">Contact Name</p>
              <p className="text-gray-500">{u?.firstName} {u?.lastName}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">Invoicing Email</p>
              <p className="text-gray-500 break-all">{u?.invoicingEmail || ''}</p>
            </div>
          </div>
        </div>

        {/* My Payment Information */}
        <div className="border border-gray-200 rounded-lg bg-[#fafbfc] px-6 py-5 self-start">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-200">
            <div className="flex items-center gap-2 text-base text-gray-700"><span className="text-[#c0392b]">&#128179;</span> My Payment Information</div>
            <div className="flex items-center gap-3">
              <Link href="/account/payment/history" className="text-sm text-gray-600 hover:text-[#00529B] hover:underline">View Payment History</Link>
              <button disabled title="Cards are entered at checkout" className={`${grayBtn} cursor-not-allowed`}>Manage</button>
              <button disabled title="Cards are entered at checkout" className={`${grayBtn} cursor-not-allowed`}>Add</button>
            </div>
          </div>
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="font-semibold text-gray-800 mb-1">Payment Method</p>
              <p className="text-gray-500">Stripe / PayPal</p>
              <p className="text-gray-400 text-xs mt-1">Cards are entered securely at checkout. We keep only the last 4 digits and expiry for display, never the full number.</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">Last 4 digits on Card</p>
              <p className="text-gray-500">{card?.cardLast4 ? `\u2022\u2022\u2022\u2022 ${card.cardLast4}` : ''}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">Expiry Month / Year</p>
              <p className="text-gray-500">{card?.cardExpMonth && card?.cardExpYear ? `${String(card.cardExpMonth).padStart(2, '0')} / ${card.cardExpYear}` : ''}</p>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">Billing Address</p>
              <p className="text-gray-500">{addr?.postalCode || ''}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-start justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" onClick={() => !saving && setEditing(false)}>
          <div className="bg-white rounded-sm shadow-xl w-full max-w-3xl my-8 px-8 py-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between pb-4 border-b border-gray-200 mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Edit Account Details {acct}</h3>
              <button onClick={() => setEditing(false)} aria-label="Close" className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
              <div className="space-y-3">
                <Row label="Customer Name"><input className={inp} value={form.company} onChange={e => f('company', e.target.value)} placeholder="Company (optional)" /></Row>
                <Row label="First Name" req><input className={inp} value={form.firstName} onChange={e => f('firstName', e.target.value)} /></Row>
                <Row label="Last Name"><input className={inp} value={form.lastName} onChange={e => f('lastName', e.target.value)} /></Row>
                <Row label="Email" req><input className={`${inp} bg-gray-50 text-gray-500`} value={u?.email || ''} disabled title="Email cannot be changed here" /></Row>
                <Row label="Invoicing Email"><input className={inp} type="email" value={form.invoicingEmail} onChange={e => f('invoicingEmail', e.target.value)} /></Row>
                <Row label="Phone" req><input className={inp} value={form.phone} onChange={e => f('phone', e.target.value)} /></Row>
              </div>
              <div className="space-y-3">
                <Row label="Address Line 1" req><input className={inp} value={form.street} onChange={e => f('street', e.target.value)} /></Row>
                <Row label="Address Line 2"><input className={inp} value={form.street2} onChange={e => f('street2', e.target.value)} /></Row>
                <Row label="City" req><input className={inp} value={form.city} onChange={e => f('city', e.target.value)} /></Row>
                <Row label="Province / State" req>
                  {form.country === 'CA' ? (
                    <select className={inp} value={form.province} onChange={e => f('province', e.target.value)}>
                      <option value="">Select</option>
                      {Object.entries(CA_PROVINCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  ) : states ? (
                    <select className={inp} value={form.province} onChange={e => f('province', e.target.value)}>
                      <option value="">Select</option>
                      {states.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : <input className={inp} value={form.province} onChange={e => f('province', e.target.value)} />}
                </Row>
                <Row label="Country" req>
                  <select className={inp} value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value, province: '' }))}>
                    {!COUNTRIES[form.country] && <option value={form.country}>{form.country}</option>}
                    {Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Row>
                <Row label="Zip / Postal code" req><input className={inp} value={form.postalCode} onChange={e => f('postalCode', e.target.value)} /></Row>
                <Row label="Shipment Notification">
                  <select className={inp} value={form.notify} onChange={e => f('notify', e.target.value)}>
                    <option value="On">On</option>
                    <option value="Off">Off</option>
                  </select>
                </Row>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-6">
              <button onClick={() => setEditing(false)} disabled={saving} className="px-5 py-2 text-sm rounded-sm bg-gray-200 text-gray-700 hover:bg-gray-300">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded-sm text-white bg-[#00529B] hover:bg-[#00529B]/90 disabled:opacity-60 flex items-center gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, req, children }: { label: string; req?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] items-start gap-2">
      <label className={lbl}>{label}{req && <span className="text-red-600">*</span>}</label>
      {children}
    </div>
  );
}
