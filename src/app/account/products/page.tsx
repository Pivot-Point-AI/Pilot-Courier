'use client';
import { useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { normalizeHsCode } from '@/lib/hs-code';
import {
  inp, lbl, COUNTRY_OPTIONS, countryCode, ModalShell, ConfirmDeleteModal, ImportCsvModal,
} from '../_saved-items/ui';

const EMPTY = { productName: '', productCode: '', description: '', harmonizedCode: '', unitPrice: '0', originCountry: 'CA' };
type Form = typeof EMPTY;

const CSV_HEADERS = ['Product Name', 'Product Code', 'Description', 'Harmonized HS Code', 'Unit Price', 'Origin Country'];
const CSV_EXAMPLE = ['Cotton T-shirt', 'TS-001', 'Men\'s cotton t-shirt', '6109.10.0012', '12.50', 'CA'];

function validate(f: Form): string | null {
  if (!f.productName.trim()) return 'Product name is required.';
  if (!f.description.trim()) return 'Description is required.';
  if (!f.harmonizedCode.trim()) return 'Harmonized HS code is required.';
  if (!normalizeHsCode(f.harmonizedCode)) return 'Harmonized HS code must be 6, 8 or 10 digits, e.g. 4901.99 or 4901.99.0000.';
  if (!f.productCode.trim()) return 'Product code is required.';
  const price = f.unitPrice.trim();
  if (price === '' || !/^\d*\.?\d+$/.test(price)) return 'Unit price must be a number of 0 or more.';
  if (parseFloat(price) > 1_000_000) return 'Unit price is too large.';
  if (!f.originCountry) return 'Please choose an origin country.';
  return null;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<null | { id?: string }>(null);
  const [showImport, setShowImport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<Form>({ ...EMPTY });
  const [formError, setFormError] = useState('');
  const [search, setSearch] = useState({ name: '', code: '', description: '', harmonized: '' });
  const [applied, setApplied] = useState({ name: '', code: '', description: '', harmonized: '' });

  const load = async () => { try { const { data } = await authApi.getProducts(); setProducts(data.products || []); } catch { toast.error('Could not load your products.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const has = (v: any, q: string) => !q || String(v || '').toLowerCase().includes(q.trim().toLowerCase());
  const filtered = products.filter(p => has(p.productName, applied.name) && has(p.productCode, applied.code) && has(p.description, applied.description) && has(p.harmonizedCode, applied.harmonized));

  const openAdd = () => { setForm({ ...EMPTY }); setFormError(''); setModal({}); };
  const openEdit = (p: any) => {
    setForm({
      productName: p.productName || '', productCode: p.productCode || '', description: p.description || '',
      harmonizedCode: p.harmonizedCode || '', unitPrice: String(p.unitPrice ?? 0), originCountry: countryCode(p.originCountry),
    });
    setFormError(''); setModal({ id: p._id });
  };
  const closeModal = () => { setModal(null); setFormError(''); };

  const handleSave = async () => {
    const problem = validate(form);
    if (problem) { setFormError(problem); return; }
    setFormError('');
    setSaving(true);
    try {
      const payload = { ...form, unitPrice: parseFloat(form.unitPrice) };
      if (modal?.id) await authApi.updateProduct(modal.id, payload); else await authApi.addProduct(payload);
      await load();
      toast.success(modal?.id ? 'Product updated.' : 'Product saved.');
      closeModal();
    } catch (err: any) { setFormError(err?.response?.data?.message || 'Failed to save the product.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    try { await authApi.deleteProduct(confirmId); await load(); toast.success('Product deleted.'); setConfirmId(null); }
    catch { toast.error('Failed to delete the product.'); } finally { setDeleting(false); }
  };

  const f = (field: keyof Form, value: string) => setForm(p => ({ ...p, [field]: value }));
  const money = (n: any) => (typeof n === 'number' ? `$${n.toFixed(2)}` : '—');

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Manage Products</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={openAdd} className="px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center justify-center gap-1.5 flex-1 sm:flex-initial">
            <Plus className="w-3.5 h-3.5" /> Add New Product +
          </button>
          <button onClick={() => setShowImport(true)} className="px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex-1 sm:flex-initial">Import Products (CSV)</button>
        </div>
      </div>

      {/* Search */}
      <form className="px-6 py-4 border-b border-gray-100" onSubmit={e => { e.preventDefault(); setApplied({ ...search }); }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className={lbl}>Product Name</label><input className={inp} value={search.name} onChange={e => setSearch(p => ({ ...p, name: e.target.value }))} /></div>
          <div><label className={lbl}>Product Code</label><input className={inp} value={search.code} onChange={e => setSearch(p => ({ ...p, code: e.target.value }))} /></div>
          <div><label className={lbl}>Description</label><input className={inp} value={search.description} onChange={e => setSearch(p => ({ ...p, description: e.target.value }))} /></div>
          <div><label className={lbl}>Harmonized HS Code</label><input className={inp} value={search.harmonized} onChange={e => setSearch(p => ({ ...p, harmonized: e.target.value }))} /></div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="submit" className="px-5 py-1.5 text-xs font-semibold border border-gray-300 rounded text-gray-600 hover:border-[#00529B] flex-1 sm:flex-initial">Search</button>
          <button type="button" onClick={() => { const e = { name: '', code: '', description: '', harmonized: '' }; setSearch(e); setApplied(e); }} className="px-4 py-1.5 text-xs border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Reset</button>
        </div>
      </form>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#00529B]" /></div>
      ) : products.length === 0 ? (
        <div className="px-6 py-8">
          <p className="text-sm font-semibold text-gray-700 mb-2">Do you ship the items things internationally often? If you do, then capturing your products here will help to save time completing your customs invoice every time.</p>
          <p className="text-sm font-semibold text-gray-700">Simply capture your product details here, and the next time you need to create a customs invoice all the fields will populate for you.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">No products match your search.</div>
      ) : (
        <>
        {/* Mobile cards */}
        <div className="md:hidden p-3 space-y-3 bg-gray-50">
          {filtered.map((p: any) => (
            <div key={p._id} className="rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden">
              <div className="flex items-center gap-3 px-4 pt-4">
                <div className="w-10 h-10 rounded-xl bg-[#00529B] text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm">
                  {(p.productName || '?').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[#c0392b] text-sm truncate">{p.productName}</p>
                  <p className="text-xs text-gray-500 font-mono truncate">{p.productCode}</p>
                </div>
              </div>
              <div className="px-4 pt-3 pb-4 space-y-2 text-xs">
                {p.description && <p className="text-gray-500">{p.description}</p>}
                <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">HS Code</p>
                    <p className="text-gray-700 font-medium">{p.harmonizedCode || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Unit Price</p>
                    <p className="font-bold text-[#00529B] text-base leading-tight">{money(p.unitPrice)}</p>
                  </div>
                </div>
                <p className="text-gray-400">Origin: {p.originCountry}</p>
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
          <thead><tr className="border-b border-gray-100">{['Product Name','Product Code','Description','HS Code','Unit Price','Country',''].map(h => (
            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400">{h}</th>
          ))}</tr></thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((p: any) => (
              <tr key={p._id} className="hover:bg-gray-50">
                <td className="px-5 py-3 font-medium text-[#c0392b]">{p.productName}</td>
                <td className="px-5 py-3 text-gray-600 text-xs font-mono">{p.productCode}</td>
                <td className="px-5 py-3 text-gray-500 text-xs">{p.description}</td>
                <td className="px-5 py-3 text-gray-500 text-xs">{p.harmonizedCode}</td>
                <td className="px-5 py-3 text-gray-700">{money(p.unitPrice)}</td>
                <td className="px-5 py-3 text-gray-500 text-xs">{p.originCountry}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <button title="Edit" aria-label="Edit product" onClick={() => openEdit(p)} className="p-1 text-gray-400 hover:text-[#00529B] transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button title="Delete" aria-label="Delete product" onClick={() => setConfirmId(p._id)} className="p-1 text-gray-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        </>
      )}

      {/* Add / Edit Product Modal */}
      {modal && (
        <ModalShell title={modal.id ? 'Edit Product' : 'Add New Product'} onClose={closeModal}>
          <div className="p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={lbl}>Product Name <span className="text-red-500">*</span></label><input className={inp} maxLength={100} value={form.productName} onChange={e => f('productName', e.target.value)} /></div>
              <div><label className={lbl}>Description <span className="text-red-500">*</span></label><input className={inp} maxLength={200} value={form.description} onChange={e => f('description', e.target.value)} /></div>
              <div><label className={lbl}>Harmonized HS Code <span className="text-red-500">*</span></label><input className={inp} maxLength={30} placeholder="e.g. 4901.99.0000" value={form.harmonizedCode} onChange={e => f('harmonizedCode', e.target.value)} /></div>
              <div><label className={lbl}>Product Code <span className="text-red-500">*</span></label><input className={inp} maxLength={50} value={form.productCode} onChange={e => f('productCode', e.target.value)} /></div>
              <div><label className={lbl}>Unit Price <span className="text-red-500">*</span></label><input type="number" inputMode="decimal" min="0" step="0.01" className={inp} value={form.unitPrice} onChange={e => f('unitPrice', e.target.value)} /></div>
              <div><label className={lbl}>Origin Country <span className="text-red-500">*</span></label>
                <select className={inp} value={form.originCountry} onChange={e => f('originCountry', e.target.value)}>
                  {COUNTRY_OPTIONS.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
            </div>
          </div>
          {formError && <div role="alert" className="mx-5 mb-3 bg-red-50 border border-red-200 rounded px-3 py-2 text-xs text-red-700">{formError}</div>}
          <div className="flex flex-wrap gap-3 px-5 py-4 border-t border-gray-100">
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center justify-center gap-2 disabled:opacity-60 flex-1 sm:flex-initial">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Save Product
            </button>
            <button onClick={closeModal} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Cancel</button>
          </div>
        </ModalShell>
      )}

      {confirmId && (
        <ConfirmDeleteModal title="Delete Product" message="Are you sure you want to delete this product? This cannot be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}

      {showImport && (
        <ImportCsvModal title="Upload Product List" noun="product list" eraseLabel="Erase existing Products"
          templateName="products_list_template.csv" headers={CSV_HEADERS} example={CSV_EXAMPLE}
          onUpload={async (csv, erase) => { const { data } = await authApi.importProducts(csv, erase); await load(); return { message: data.message || 'Products imported.' }; }}
          onClose={() => setShowImport(false)} />
      )}
    </div>
  );
}
