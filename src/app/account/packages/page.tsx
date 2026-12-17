'use client';
import { useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSettingsForForm } from '@/lib/user-settings';
import { inp, lbl, ModalShell, ConfirmDeleteModal } from '../_saved-items/ui';

// No pre-filled numbers: a person must type the real size and weight of the box.
const EMPTY = { name: '', description: '', length: '', width: '', height: '', weight: '', specialHandling: false };
type Form = typeof EMPTY;

const positive = (v: string, max: number) => /^\d*\.?\d+$/.test(v.trim()) && parseFloat(v) > 0 && parseFloat(v) <= max;

function validate(f: Form): string | null {
  if (!f.name.trim()) return 'Package name is required.';
  if (!f.description.trim()) return 'Description is required.';
  if (!positive(f.length, 1000)) return 'Length must be a number greater than 0.';
  if (!positive(f.width, 1000)) return 'Width must be a number greater than 0.';
  if (!positive(f.height, 1000)) return 'Height must be a number greater than 0.';
  if (!positive(f.weight, 2000)) return 'Weight must be a number greater than 0.';
  return null;
}

export default function PackagesPage() {
  // Units follow the Settings page (metric = cm / kg, imperial = in / lbs); there is no units dropdown here.
  const settings = useSettingsForForm();
  const defaultUnits = settings.unit === 'imperial' ? { dim: 'in', wt: 'lbs' } : { dim: 'cm', wt: 'kg' };

  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<null | { id?: string; dim: string; wt: string }>(null);
  const [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<Form>({ ...EMPTY });
  const [formError, setFormError] = useState('');

  const load = async () => { try { const { data } = await authApi.getPackages(); setPackages(data.packages || []); } catch { toast.error('Could not load your packages.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm({ ...EMPTY }); setFormError(''); setModal({ dim: defaultUnits.dim, wt: defaultUnits.wt }); };
  const openEdit = (p: any) => {
    setForm({
      name: p.name || '', description: p.description || '', length: String(p.length ?? ''), width: String(p.width ?? ''),
      height: String(p.height ?? ''), weight: String(p.weight ?? ''), specialHandling: !!p.specialHandling,
    });
    setFormError('');
    // A saved package keeps the units it was created in, so its numbers keep their meaning.
    setModal({ id: p._id, dim: p.dimensionUnit || 'in', wt: p.weightUnit || 'lbs' });
  };
  const closeModal = () => { setModal(null); setFormError(''); };

  const handleSave = async () => {
    const problem = validate(form);
    if (problem) { setFormError(problem); return; }
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name, description: form.description, specialHandling: form.specialHandling,
        length: parseFloat(form.length), width: parseFloat(form.width), height: parseFloat(form.height), weight: parseFloat(form.weight),
      };
      if (modal?.id) await authApi.updatePackage(modal.id, payload); else await authApi.addPackage(payload);
      await load();
      toast.success(modal?.id ? 'Package updated.' : 'Package saved.');
      closeModal();
    } catch (err: any) { setFormError(err?.response?.data?.message || 'Failed to save the package.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    try { await authApi.deletePackage(confirmId); await load(); toast.success('Package deleted.'); setConfirmId(null); }
    catch { toast.error('Failed to delete the package.'); } finally { setDeleting(false); }
  };

  const f = (field: keyof Form, value: any) => setForm(p => ({ ...p, [field]: value }));
  const numField = (field: 'length' | 'width' | 'height' | 'weight', label: string, unit: string) => (
    <div>
      <label className={lbl}>{label} ({unit}) <span className="text-red-500">*</span></label>
      <input type="number" inputMode="decimal" min="0.01" step="0.01" className={inp} value={form[field]} onChange={e => f(field, e.target.value)} />
    </div>
  );

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Manage Packages</h2>
        <button onClick={openAdd} className="px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center justify-center gap-1.5 w-full sm:w-auto">
          <Plus className="w-3.5 h-3.5" /> Add New Package +
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#00529B]" /></div>
      ) : packages.length === 0 ? (
        <div className="px-6 py-8">
          <p className="text-sm font-semibold text-gray-700 mb-2">Do you ship using the same box dimensions and weights on a regular basis? If you do, then capturing and storing you common package types will save you time.</p>
          <p className="text-sm font-semibold text-gray-700">Simply capture your package details here, and the next time you quote a shipment, simply choose your package from the drop-down list. No need to input dimensions or weights. You&apos;re all set.</p>
        </div>
      ) : (
        <>
        {/* Mobile cards */}
        <div className="md:hidden p-3 space-y-3 bg-gray-50">
          {packages.map((p: any) => (
            <div key={p._id} className="rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden">
              <div className="flex items-center gap-3 px-4 pt-4">
                <div className="w-10 h-10 rounded-xl bg-[#00529B] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm">
                  {(p.name || '?').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#c0392b] text-sm truncate">{p.name}</p>
                  <p className="text-xs text-gray-500 truncate">{p.description}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded flex-shrink-0 ${p.specialHandling ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>{p.specialHandling ? 'Special' : 'Standard'}</span>
              </div>
              <div className="px-4 pt-3 pb-4">
                <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl px-3 py-2.5 text-xs">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Dimensions</p>
                    <p className="text-gray-700 font-medium">{p.length}×{p.width}×{p.height} {p.dimensionUnit}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Weight</p>
                    <p className="text-gray-700 font-medium">{p.weight} {p.weightUnit}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 border-t border-gray-100 divide-x divide-gray-100 bg-gray-50/60">
                <button onClick={() => openEdit(p)} className="flex items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-white hover:text-[#00529B] transition-colors">
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button onClick={() => setConfirmId(p._id)} className="flex items-center justify-center gap-1 py-3 text-[11px] font-semibold text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-gray-100">{['Name','Description','Dimensions (L×W×H)','Weight','Handling',''].map(h => (
            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400">{h}</th>
          ))}</tr></thead>
          <tbody className="divide-y divide-gray-50">
            {packages.map((p: any) => (
              <tr key={p._id} className="hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-[#c0392b]">{p.name}</td>
                <td className="px-5 py-3 text-gray-500 text-xs">{p.description}</td>
                <td className="px-5 py-3 text-gray-600 text-xs">{p.length}×{p.width}×{p.height} {p.dimensionUnit}</td>
                <td className="px-5 py-3 text-gray-600 text-xs">{p.weight} {p.weightUnit}</td>
                <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded ${p.specialHandling ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>{p.specialHandling ? 'Yes' : 'No'}</span></td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <button title="Edit" aria-label="Edit package" onClick={() => openEdit(p)} className="p-1 text-gray-400 hover:text-[#00529B] transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button title="Delete" aria-label="Delete package" onClick={() => setConfirmId(p._id)} className="p-1 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        </>
      )}

      {/* Add / Edit Package Modal */}
      {modal && (
        <ModalShell title={modal.id ? 'Edit Package' : 'Add New Package'} onClose={closeModal} wide>
          <div className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={lbl}>Package Name <span className="text-red-500">*</span></label><input className={inp} maxLength={60} value={form.name} onChange={e => f('name', e.target.value)} /></div>
              <div><label className={lbl}>Description <span className="text-red-500">*</span></label><input className={inp} maxLength={120} value={form.description} onChange={e => f('description', e.target.value)} /></div>
            </div>
            {/* DOM / tab order is Length, Width, Height, Weight; on wide screens Length+Width sit in the left column like netParcel. */}
            <div className="border-t border-gray-100 mt-3 pt-3 grid grid-cols-1 sm:grid-cols-2 sm:grid-flow-col sm:grid-rows-2 gap-3">
              {numField('length', 'Length', modal.dim)}
              {numField('width', 'Width', modal.dim)}
              {numField('height', 'Height', modal.dim)}
              {numField('weight', 'Weight', modal.wt)}
            </div>
            <div className="border-t border-gray-100 mt-3 pt-3">
              <label className={lbl}>Special Handling <span className="text-red-500">*</span></label>
              <select className={`${inp} sm:w-40`} value={form.specialHandling ? 'yes' : 'no'} onChange={e => f('specialHandling', e.target.value === 'yes')}>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>
          {formError && <div role="alert" className="mx-5 mb-3 bg-red-50 border border-red-200 rounded px-3 py-2 text-xs text-red-700">{formError}</div>}
          <div className="flex flex-wrap gap-3 px-5 py-4 border-t border-gray-100">
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center justify-center gap-2 disabled:opacity-60 flex-1 sm:flex-initial">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} {modal.id ? 'Save Package' : 'Create New Package'}
            </button>
            <button onClick={closeModal} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Cancel</button>
          </div>
        </ModalShell>
      )}

      {confirmId && (
        <ConfirmDeleteModal title="Delete Package" message="Are you sure you want to delete this package? This cannot be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}
    </div>
  );
}
