'use client';
import { useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';
import { Trash2, Edit2, Eye, Loader2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  inp, lbl, COUNTRY_OPTIONS, countryCode, useProvinces,
  ModalShell, FormRow, ConfirmDeleteModal, ImportCsvModal,
} from '../_saved-items/ui';

const EMPTY = {
  company: '', name: '', email: '', phone: '', street: '', street2: '', city: '', province: '', postalCode: '', country: 'CA',
  residential: false, isDefaultFrom: false, isDefaultTo: false,
};
type Form = typeof EMPTY;

// Same column order as the add form; the server accepts these headers (see backend utils/saved-items.ts).
const CSV_HEADERS = ['Company', 'Contact Name', 'Email', 'Phone', 'Address Line 1', 'Address Line 2', 'City', 'Province', 'Postal Code', 'Country', 'Residential', 'Default From', 'Default To'];
const CSV_EXAMPLE = ['Example Inc', 'Jane Doe', 'jane@example.com', '4165550123', '123 Main St', 'Suite 4', 'Toronto', 'ON', 'M5V 2T6', 'CA', 'No', 'No', 'No'];

const POSTAL_CA = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
const POSTAL_US = /^\d{5}(-\d{4})?$/;

// Required fields follow netParcel's Add New Contact: Address Line 1, City, Country, Company, Contact Name, Phone.
// Email, Province / State and Zip / Postal code are optional (but checked when filled in).
function validate(f: Form): string | null {
  if (!f.street.trim()) return 'Address line 1 is required.';
  if (!f.city.trim()) return 'City is required.';
  if (!f.company.trim()) return 'Company is required.';
  if (!f.name.trim()) return 'Contact name is required.';
  if (!f.phone.trim()) return 'Phone is required.';
  if (f.postalCode.trim() && f.country === 'CA' && !POSTAL_CA.test(f.postalCode.trim())) return 'Enter a valid Canadian postal code, e.g. M5V 2T6.';
  if (f.postalCode.trim() && f.country === 'US' && !POSTAL_US.test(f.postalCode.trim())) return 'Enter a valid US ZIP code, e.g. 90210.';
  if (!/^[0-9+()\-.\s]+$/.test(f.phone) || f.phone.replace(/\D/g, '').length < 7) return 'Enter a valid phone number (at least 7 digits).';
  if (f.email.trim() && !/^[^\s@,;<>"']+@[^\s@,;<>"']+\.[^\s@,;<>"']+$/.test(f.email.trim())) return 'Enter a valid email address.';
  return null;
}

const toForm = (a: any): Form => ({
  company: a.company || '', name: a.name || '', email: a.email || '', phone: a.phone || '',
  street: a.street || '', street2: a.street2 || '', city: a.city || '', province: a.province || '',
  postalCode: a.postalCode || '', country: countryCode(a.country),
  residential: !!a.residential,
  isDefaultFrom: !!(a.isDefaultFrom || a.isDefault), // isDefault is the older single "default address" flag
  isDefaultTo: !!a.isDefaultTo,
});

export default function AddressBookPage() {
  const { user, fetchMe } = useAuthStore();
  const [search, setSearch] = useState({ company: '', name: '', city: '', postalCode: '' });
  const [applied, setApplied] = useState({ company: '', name: '', city: '', postalCode: '' });
  const [modal, setModal] = useState<null | { mode: 'add' | 'edit' | 'view'; id?: string }>(null);
  const [showImport, setShowImport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<Form>({ ...EMPTY });
  const [formError, setFormError] = useState('');
  const provinces = useProvinces(modal ? form.country : '');

  const addresses: any[] = user?.savedAddresses || [];

  const filtered = addresses.filter(a => {
    const has = (v: any, q: string) => !q || String(v || '').toLowerCase().includes(q.trim().toLowerCase());
    return has(a.company, applied.company) && has(a.name, applied.name) && has(a.city, applied.city) && has(a.postalCode, applied.postalCode);
  });

  const openAdd = () => { setForm({ ...EMPTY }); setFormError(''); setModal({ mode: 'add' }); };
  const openRow = (a: any, mode: 'edit' | 'view') => { setForm(toForm(a)); setFormError(''); setModal({ mode, id: a._id }); };
  const closeModal = () => { setModal(null); setFormError(''); };

  const handleSave = async () => {
    const problem = validate(form);
    if (problem) { setFormError(problem); return; }
    setFormError('');
    setSaving(true);
    try {
      if (modal?.mode === 'edit' && modal.id) await authApi.updateAddress(modal.id, form);
      else await authApi.addAddress(form);
      await fetchMe();
      toast.success(modal?.mode === 'edit' ? 'Contact updated.' : 'Contact saved.');
      closeModal();
    } catch (err: any) { setFormError(err?.response?.data?.message || 'Failed to save the contact.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    try {
      await authApi.deleteAddress(confirmId);
      await fetchMe();
      toast.success('Contact deleted.');
      setConfirmId(null);
    } catch { toast.error('Failed to delete the contact.'); }
    finally { setDeleting(false); }
  };

  const f = (field: keyof Form, value: any) => setForm(p => {
    const next = { ...p, [field]: value };
    if (field === 'country') next.province = ''; // the old province may not exist in the new country
    return next;
  });

  const readOnly = modal?.mode === 'view';
  const provinceKnown = provinces.some(p => p.value === form.province);

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Search &amp; Manage Contacts</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={openAdd}
            className="px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 transition-all flex items-center gap-1.5 flex-1 sm:flex-initial justify-center">
            <Plus className="w-3.5 h-3.5" /> Add New Contact +
          </button>
          <button onClick={() => setShowImport(true)}
            className="px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 transition-all flex-1 sm:flex-initial">
            Import Contacts (CSV)
          </button>
        </div>
      </div>

      {/* Search bar */}
      <form className="px-5 py-4 border-b border-gray-100" onSubmit={e => { e.preventDefault(); setApplied({ ...search }); }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div><label className={lbl}>Company</label><input className={inp} value={search.company} onChange={e => setSearch(p => ({ ...p, company: e.target.value }))} /></div>
          <div><label className={lbl}>Contact Name</label><input className={inp} value={search.name} onChange={e => setSearch(p => ({ ...p, name: e.target.value }))} /></div>
          <div><label className={lbl}>City</label><input className={inp} value={search.city} onChange={e => setSearch(p => ({ ...p, city: e.target.value }))} /></div>
          <div><label className={lbl}>Zip / Postal code</label><input className={inp} value={search.postalCode} onChange={e => setSearch(p => ({ ...p, postalCode: e.target.value }))} /></div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="submit" className="px-5 py-1.5 text-xs font-semibold rounded border border-gray-300 text-gray-600 hover:border-[#00529B] hover:text-[#00529B] transition-all flex-1 sm:flex-initial">Search</button>
          <button type="button" onClick={() => { const e = { company: '', name: '', city: '', postalCode: '' }; setSearch(e); setApplied(e); }} className="px-4 py-1.5 text-xs border border-gray-300 rounded text-gray-500 hover:border-gray-400 transition-all flex-1 sm:flex-initial">Reset</button>
        </div>
      </form>

      {/* Count */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-700">{filtered.length} Total Contacts</p>
        <p className="text-xs text-gray-400">{addresses.length} Contacts</p>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          {addresses.length === 0 ? 'No contacts found. Add your first contact above.' : 'No contacts match your search.'}
        </div>
      ) : (
        <>
        {/* Mobile cards */}
        <div className="md:hidden p-3 space-y-3 bg-gray-50">
          {filtered.map((a: any) => (
            <div key={a._id} className="rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden">
              <div className="flex items-start gap-3 px-4 pt-4">
                <div className="w-10 h-10 rounded-xl bg-[#00529B] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm">
                  {(a.company || a.name || '?').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#c0392b] text-sm truncate">{a.company || a.name}</p>
                  <p className="text-xs text-gray-500 truncate">{a.name}</p>
                </div>
              </div>
              <div className="px-4 pt-3 pb-4 space-y-2 text-xs">
                <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Location</p>
                  <p className="text-gray-700 font-medium uppercase">{a.city}{a.province ? `, ${a.province}` : ''}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Email</p>
                  {a.email ? <a href={`mailto:${a.email}`} className="text-[#c0392b] hover:underline">{a.email}</a> : <span className="text-gray-300">—</span>}
                </div>
              </div>
              <div className="grid grid-cols-3 border-t border-gray-100 divide-x divide-gray-100 bg-gray-50/60">
                <button title="View" onClick={() => openRow(a, 'view')} className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-[#00529B] transition-colors">
                  <Eye className="w-4 h-4" /> View
                </button>
                <button title="Edit" onClick={() => openRow(a, 'edit')} className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-[#00529B] transition-colors">
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button title="Delete" onClick={() => setConfirmId(a._id)}
                  className="flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {['Company / Person', 'City', 'State / Province', 'Contact Name', 'Email', ''].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((a: any) => (
              <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3">
                  <button onClick={() => openRow(a, 'view')} className="font-medium text-[#c0392b] hover:underline text-left">{a.company || a.name}</button>
                </td>
                <td className="px-5 py-3 text-gray-600 uppercase text-xs">{a.city}</td>
                <td className="px-5 py-3 text-gray-600 text-xs">{a.province}</td>
                <td className="px-5 py-3 text-gray-700">{a.name}</td>
                <td className="px-5 py-3">
                  {a.email ? <a href={`mailto:${a.email}`} className="text-[#c0392b] hover:underline text-xs">{a.email}</a> : <span className="text-gray-300 text-xs">—</span>}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <button title="View" aria-label="View contact" onClick={() => openRow(a, 'view')} className="p-1 text-gray-400 hover:text-[#00529B] transition-colors"><Eye className="w-3.5 h-3.5" /></button>
                    <button title="Edit" aria-label="Edit contact" onClick={() => openRow(a, 'edit')} className="p-1 text-gray-400 hover:text-[#00529B] transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button title="Delete" aria-label="Delete contact" onClick={() => setConfirmId(a._id)} className="p-1 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        </>
      )}

      {/* Add / Edit / View Contact Modal */}
      {modal && (
        <ModalShell title={modal.mode === 'add' ? 'Add New Contact' : modal.mode === 'edit' ? 'Edit Contact' : 'View Contact'} onClose={closeModal} size="xl">
          <fieldset disabled={readOnly} className="p-5 max-h-[70vh] overflow-y-auto border-0 min-w-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
              {/* Left column: the address */}
              <div className="space-y-3">
                <FormRow label="Address Line 1" required={!readOnly}><input className={inp} maxLength={120} value={form.street} onChange={e => f('street', e.target.value)} /></FormRow>
                <FormRow label="Address Line 2"><input className={inp} maxLength={120} value={form.street2} onChange={e => f('street2', e.target.value)} /></FormRow>
                <FormRow label="City" required={!readOnly}><input className={inp} maxLength={80} value={form.city} onChange={e => f('city', e.target.value)} /></FormRow>
                <FormRow label="Province / State">
                  {provinces.length > 0 ? (
                    <select className={inp} value={form.province} onChange={e => f('province', e.target.value)}>
                      <option value=""></option>
                      {form.province && !provinceKnown && <option value={form.province}>{form.province}</option>}
                      {provinces.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                  ) : (
                    <input className={inp} maxLength={60} value={form.province} onChange={e => f('province', e.target.value)} />
                  )}
                </FormRow>
                <FormRow label="Zip / Postal code"><input className={inp} maxLength={20} value={form.postalCode} onChange={e => f('postalCode', e.target.value)} /></FormRow>
                <FormRow label="Country" required={!readOnly}>
                  <select className={inp} value={form.country} onChange={e => f('country', e.target.value)}>
                    {COUNTRY_OPTIONS.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                </FormRow>
              </div>
              {/* Right column: the contact */}
              <div className="space-y-3 md:self-start">
                <FormRow label="Company" required={!readOnly}><input className={inp} maxLength={100} value={form.company} onChange={e => f('company', e.target.value)} /></FormRow>
                <FormRow label="Contact Name" required={!readOnly}><input className={inp} maxLength={100} value={form.name} onChange={e => f('name', e.target.value)} /></FormRow>
                <FormRow label="Email"><input className={inp} type="email" maxLength={254} value={form.email} onChange={e => f('email', e.target.value)} /></FormRow>
                <FormRow label="Phone" required={!readOnly}><input className={inp} type="tel" maxLength={30} value={form.phone} onChange={e => f('phone', e.target.value)} /></FormRow>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2 pt-5">
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer"><input type="checkbox" checked={form.residential} onChange={e => f('residential', e.target.checked)} className="accent-[#00529B]" /> Residential</label>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer"><input type="checkbox" checked={form.isDefaultFrom} onChange={e => f('isDefaultFrom', e.target.checked)} className="accent-[#00529B]" /> Default Ship From Address</label>
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer"><input type="checkbox" checked={form.isDefaultTo} onChange={e => f('isDefaultTo', e.target.checked)} className="accent-[#00529B]" /> Default Ship To Address</label>
            </div>
          </fieldset>
          {formError && <div role="alert" className="mx-5 mb-3 bg-red-50 border border-red-200 rounded px-3 py-2 text-xs text-red-700">{formError}</div>}
          <div className="flex flex-wrap gap-3 px-5 py-4 border-t border-gray-100 justify-end">
            {readOnly ? (
              <>
                <button onClick={closeModal} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Close</button>
                <button onClick={() => setModal({ mode: 'edit', id: modal.id })} className="px-5 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex-1 sm:flex-initial">Edit</button>
              </>
            ) : (
              <>
                <button onClick={closeModal} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center gap-2 disabled:opacity-60 flex-1 sm:flex-initial justify-center">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Save Contact
                </button>
              </>
            )}
          </div>
        </ModalShell>
      )}

      {confirmId && (
        <ConfirmDeleteModal title="Delete Contact" message="Are you sure you want to delete this contact? This cannot be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}

      {showImport && (
        <ImportCsvModal title="Upload Address Book" noun="address book" eraseLabel="Erase existing addresses"
          templateName="address_book_template.csv" headers={CSV_HEADERS} example={CSV_EXAMPLE}
          onUpload={async (csv, erase) => { const { data } = await authApi.importAddresses(csv, erase); await fetchMe(); return { message: data.message || 'Contacts imported.' }; }}
          onClose={() => setShowImport(false)} />
      )}
    </div>
  );
}
