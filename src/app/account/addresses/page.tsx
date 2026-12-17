'use client';
import { useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';
import { BookUser, Eye, Pencil, Plus, SearchX, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { COUNTRY_CHOICES, countryCode, countryName, useProvinces, ConfirmDeleteModal, ImportCsvModal } from '../_saved-items/ui';
import { Button, Checkbox, EmptyState, Field, FormSection, IconButton, inp, link, LoadingRows, MobileFilters, Modal, PageHeader, Panel, Pill, RowCard, RowCards, Table, Td, Tr } from '../_ui/kit';
import { SearchSelect } from '../_ui/SearchSelect';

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
  const reset = () => { const e = { company: '', name: '', city: '', postalCode: '' }; setSearch(e); setApplied(e); };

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

  const hasDefault = (a: any) => a.isDefaultFrom || a.isDefault || a.isDefaultTo;
  const defaults = (a: any) => (
    <span className="inline-flex flex-wrap gap-1.5">
      {(a.isDefaultFrom || a.isDefault) && <Pill tone="blue">Default from</Pill>}
      {a.isDefaultTo && <Pill tone="blue">Default to</Pill>}
    </span>
  );
  const text = (field: 'company' | 'name' | 'email' | 'phone' | 'street' | 'street2' | 'city' | 'postalCode', props: React.InputHTMLAttributes<HTMLInputElement>) =>
    (a: object) => <input className={inp} value={form[field]} onChange={e => f(field, e.target.value)} {...props} {...a} />;

  return (
    <>
      <PageHeader title="Address book" description="Save the people and places you ship to or from, then pick them when you book.">
        <Button icon={Upload} onClick={() => setShowImport(true)}>Import CSV</Button>
        <Button variant="primary" icon={Plus} onClick={openAdd}>Add contact</Button>
      </PageHeader>

      <Panel>
        <MobileFilters count={Object.values(applied).filter(v => v.trim()).length}>
        <form onSubmit={e => { e.preventDefault(); setApplied({ ...search }); }} className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] items-end gap-4 px-5 sm:px-6 py-5 border-b border-slate-200">
          <Field label="Company">{a => <input className={inp} value={search.company} onChange={e => setSearch(p => ({ ...p, company: e.target.value }))} {...a} />}</Field>
          <Field label="Contact name">{a => <input className={inp} value={search.name} onChange={e => setSearch(p => ({ ...p, name: e.target.value }))} {...a} />}</Field>
          <Field label="City">{a => <input className={inp} value={search.city} onChange={e => setSearch(p => ({ ...p, city: e.target.value }))} {...a} />}</Field>
          <Field label="ZIP / postal code">{a => <input className={inp} value={search.postalCode} onChange={e => setSearch(p => ({ ...p, postalCode: e.target.value }))} {...a} />}</Field>
          <div className="flex gap-2 [&>*]:flex-1 min-[420px]:col-span-2 lg:col-span-1">
            <Button type="submit">Search</Button>
            <Button variant="ghost" onClick={reset}>Reset</Button>
          </div>
        </form>
        </MobileFilters>

        {!user ? <LoadingRows /> : addresses.length === 0 ? (
          <EmptyState icon={BookUser} title="Your address book is empty" action={<Button icon={Plus} onClick={openAdd}>Add contact</Button>}>
            Add your first contact, or import a whole list from a CSV file.
          </EmptyState>
        ) : filtered.length === 0 ? (
          <EmptyState icon={SearchX} title="No contacts match" action={<Button onClick={reset}>Clear search</Button>}>Try fewer words, or just the city or postal code.</EmptyState>
        ) : (
          <>
            <p className="px-5 sm:px-6 py-3 text-sm text-slate-600 border-b border-slate-200"><span className="font-semibold text-slate-900">{filtered.length}</span>{filtered.length !== addresses.length && ` of ${addresses.length}`} {addresses.length === 1 ? 'contact' : 'contacts'}</p>
            <RowCards>
              {filtered.map((a: any) => (
                <RowCard key={a._id} onOpen={() => openRow(a, 'view')} title={<button type="button" onClick={() => openRow(a, 'view')} className={`text-left ${link} font-semibold`}>{a.company || a.name}</button>}
                  subtitle={a.company ? a.name : undefined} badge={hasDefault(a) ? defaults(a) : undefined}
                  facts={[['City', [a.city, a.province].filter(Boolean).join(', ')], ['Phone', a.phone]]}
                  actions={<>
                    <Button icon={Eye} onClick={() => openRow(a, 'view')}>View</Button>
                    <Button icon={Pencil} onClick={() => openRow(a, 'edit')}>Edit</Button>
                    <Button icon={Trash2} onClick={() => setConfirmId(a._id)}>Delete</Button>
                  </>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table minWidth={860} columns={['Company', 'Contact', 'City', 'Email', 'Phone', { label: 'Actions', hidden: true }]}>
                {filtered.map((a: any) => (
                  <Tr key={a._id} onOpen={() => openRow(a, 'view')}>
                    <Td>
                      <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <button type="button" onClick={() => openRow(a, 'view')} className={`text-left ${link}`}>{a.company || a.name}</button>
                        {hasDefault(a) && defaults(a)}
                      </span>
                    </Td>
                    <Td>{a.name}</Td>
                    <Td>{[a.city, a.province].filter(Boolean).join(', ')}</Td>
                    <Td className="break-all">{a.email ? <a href={`mailto:${a.email}`} className="hover:underline underline-offset-2">{a.email}</a> : '—'}</Td>
                    <Td nowrap className="tabular-nums">{a.phone || '—'}</Td>
                    <Td right nowrap>
                      <IconButton label={`View ${a.company || a.name}`} icon={Eye} onClick={() => openRow(a, 'view')} />
                      <IconButton label={`Edit ${a.company || a.name}`} icon={Pencil} onClick={() => openRow(a, 'edit')} />
                      <IconButton label={`Delete ${a.company || a.name}`} icon={Trash2} danger onClick={() => setConfirmId(a._id)} />
                    </Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </>
        )}
      </Panel>

      {modal && readOnly && (
        <Modal key="view" title={form.company || form.name || 'Contact'} size="sm" onClose={closeModal} footer={<>
          <Button onClick={closeModal}>Close</Button>
          <Button variant="primary" icon={Pencil} onClick={() => setModal({ mode: 'edit', id: modal.id })}>Edit contact</Button>
        </>}>
          <dl className="space-y-4 text-sm">
            {([
              ['Contact name', form.name],
              ['Address', (
                <address key="a" className="not-italic leading-relaxed">
                  {form.street}{form.street2 ? `, ${form.street2}` : ''}<br />
                  {[form.city, form.province, form.postalCode].filter(Boolean).join(', ')}<br />
                  {countryName(form.country)}
                </address>
              )],
              ['Phone', form.phone],
              ['Email', form.email],
              ['Residential', form.residential ? 'Yes' : 'No'],
              ['Default for', [form.isDefaultFrom && 'Ship from', form.isDefaultTo && 'Ship to'].filter(Boolean).join(', ')],
            ] as [string, React.ReactNode][]).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] gap-4"><dt className="text-slate-600">{k}</dt><dd className="text-slate-900 break-words min-w-0">{v || '—'}</dd></div>
            ))}
          </dl>
        </Modal>
      )}

      {modal && !readOnly && (
        <Modal key="form" title={modal.mode === 'add' ? 'Add contact' : 'Edit contact'} size="lg" busy={saving} onClose={closeModal} onSubmit={handleSave} error={formError} footer={<>
          <Button onClick={closeModal} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" busy={saving}>Save contact</Button>
        </>}>
          <div className="divide-y divide-slate-200 space-y-6">
            <FormSection title="Contact">
              <Field label="Company" required>{text('company', { maxLength: 100 })}</Field>
              <Field label="Contact name" required>{text('name', { maxLength: 100 })}</Field>
              <Field label="Phone" required>{text('phone', { type: 'tel', maxLength: 30 })}</Field>
              <Field label="Email">{text('email', { type: 'email', maxLength: 254 })}</Field>
            </FormSection>
            <FormSection title="Address">
              <Field label="Country" required>
                {a => <SearchSelect noun="country" value={form.country} onChange={v => f('country', v)} options={COUNTRY_CHOICES} {...a} />}
              </Field>
              <Field label="ZIP / postal code">{text('postalCode', { maxLength: 20 })}</Field>
              <Field label="Address line 1" required>{text('street', { maxLength: 120 })}</Field>
              <Field label="Address line 2">{text('street2', { maxLength: 120 })}</Field>
              <Field label="City" required>{text('city', { maxLength: 80 })}</Field>
              <Field label="Province / state">
                {a => provinces.length > 0 ? (
                  <SearchSelect noun="province or state" value={form.province} onChange={v => f('province', v)} options={provinces} {...a} />
                ) : <input className={inp} maxLength={60} value={form.province} onChange={e => f('province', e.target.value)} {...a} />}
              </Field>
            </FormSection>
            <div className="pt-5 flex flex-col sm:flex-row sm:flex-wrap gap-x-8 gap-y-1.5">
              <Checkbox label="Residential address" checked={form.residential} onChange={e => f('residential', e.target.checked)} />
              <Checkbox label="Default ship-from address" checked={form.isDefaultFrom} onChange={e => f('isDefaultFrom', e.target.checked)} />
              <Checkbox label="Default ship-to address" checked={form.isDefaultTo} onChange={e => f('isDefaultTo', e.target.checked)} />
            </div>
          </div>
        </Modal>
      )}

      {confirmId && (
        <ConfirmDeleteModal title="Delete contact" message="Delete this contact from your address book? This can't be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}

      {showImport && (
        <ImportCsvModal title="Import contacts" noun="address book" eraseLabel="Replace all my existing contacts"
          templateName="address_book_template.csv" headers={CSV_HEADERS} example={CSV_EXAMPLE}
          onUpload={async (csv, erase) => { const { data } = await authApi.importAddresses(csv, erase); await fetchMe(); return { message: data.message || 'Contacts imported.' }; }}
          onClose={() => setShowImport(false)} />
      )}
    </>
  );
}
