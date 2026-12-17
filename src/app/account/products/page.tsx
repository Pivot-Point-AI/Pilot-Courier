'use client';
import { useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { Pencil, Plus, SearchX, Tag, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { normalizeHsCode } from '@/lib/hs-code';
import { COUNTRY_CHOICES, countryCode, countryName, ConfirmDeleteModal, ImportCsvModal } from '../_saved-items/ui';
import { Button, EmptyState, Field, IconButton, inp, LoadingRows, MobileFilters, Modal, PageHeader, Panel, RowCard, RowCards, Table, Td, Tr } from '../_ui/kit';
import { SearchSelect } from '../_ui/SearchSelect';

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
  const reset = () => { const e = { name: '', code: '', description: '', harmonized: '' }; setSearch(e); setApplied(e); };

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
    <>
      <PageHeader title="Products" description="Save the items you ship abroad. Their details fill in for you on the customs invoice.">
        <Button icon={Upload} onClick={() => setShowImport(true)}>Import CSV</Button>
        <Button variant="primary" icon={Plus} onClick={openAdd}>Add product</Button>
      </PageHeader>

      <Panel>
        <MobileFilters count={Object.values(applied).filter(v => v.trim()).length}>
        <form onSubmit={e => { e.preventDefault(); setApplied({ ...search }); }} className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] items-end gap-4 px-5 sm:px-6 py-5 border-b border-slate-200">
          <Field label="Product name">{a => <input className={inp} value={search.name} onChange={e => setSearch(p => ({ ...p, name: e.target.value }))} {...a} />}</Field>
          <Field label="Product code">{a => <input className={inp} value={search.code} onChange={e => setSearch(p => ({ ...p, code: e.target.value }))} {...a} />}</Field>
          <Field label="Description">{a => <input className={inp} value={search.description} onChange={e => setSearch(p => ({ ...p, description: e.target.value }))} {...a} />}</Field>
          <Field label="HS code">{a => <input className={inp} value={search.harmonized} onChange={e => setSearch(p => ({ ...p, harmonized: e.target.value }))} {...a} />}</Field>
          <div className="flex gap-2 [&>*]:flex-1 min-[420px]:col-span-2 lg:col-span-1">
            <Button type="submit">Search</Button>
            <Button variant="ghost" onClick={reset}>Reset</Button>
          </div>
        </form>
        </MobileFilters>

        {loading ? <LoadingRows /> : products.length === 0 ? (
          <EmptyState icon={Tag} title="No saved products yet" action={<Button icon={Plus} onClick={openAdd}>Add product</Button>}>
            Add a product once, and its HS code, price and origin are ready for your next international shipment.
          </EmptyState>
        ) : filtered.length === 0 ? (
          <EmptyState icon={SearchX} title="No products match" action={<Button onClick={reset}>Clear search</Button>}>Try fewer words, or part of the product code.</EmptyState>
        ) : (
          <>
            <p className="px-5 sm:px-6 py-3 text-sm text-slate-600 border-b border-slate-200"><span className="font-semibold text-slate-900">{filtered.length}</span>{filtered.length !== products.length && ` of ${products.length}`} {products.length === 1 ? 'product' : 'products'}</p>
            <RowCards>
              {filtered.map((p: any) => (
                <RowCard key={p._id} onOpen={() => openEdit(p)} title={p.productName} subtitle={p.description} facts={[['Code', p.productCode], ['Unit price', money(p.unitPrice)], ['HS code', p.harmonizedCode], ['Origin', countryName(p.originCountry)]]}
                  actions={<>
                    <Button icon={Pencil} onClick={() => openEdit(p)}>Edit</Button>
                    <Button icon={Trash2} onClick={() => setConfirmId(p._id)}>Delete</Button>
                  </>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table minWidth={860} columns={['Product', 'Code', 'Description', 'HS code', 'Origin', { label: 'Unit price', right: true }, { label: 'Actions', hidden: true }]}>
                {filtered.map((p: any) => (
                  <Tr key={p._id} onOpen={() => openEdit(p)}>
                    <Td strong>{p.productName}</Td>
                    <Td nowrap>{p.productCode}</Td>
                    <Td>{p.description}</Td>
                    <Td nowrap className="tabular-nums">{p.harmonizedCode}</Td>
                    <Td>{countryName(p.originCountry)}</Td>
                    <Td right strong>{money(p.unitPrice)}</Td>
                    <Td right nowrap>
                      <IconButton label={`Edit ${p.productName}`} icon={Pencil} onClick={() => openEdit(p)} />
                      <IconButton label={`Delete ${p.productName}`} icon={Trash2} danger onClick={() => setConfirmId(p._id)} />
                    </Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </>
        )}
      </Panel>

      {modal && (
        <Modal title={modal.id ? 'Edit product' : 'Add product'} busy={saving} onClose={closeModal} onSubmit={handleSave} error={formError} footer={<>
          <Button onClick={closeModal} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" busy={saving}>Save product</Button>
        </>}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Product name" required>{a => <input className={inp} maxLength={100} value={form.productName} onChange={e => f('productName', e.target.value)} {...a} />}</Field>
            <Field label="Product code" required>{a => <input className={inp} maxLength={50} value={form.productCode} onChange={e => f('productCode', e.target.value)} {...a} />}</Field>
            <Field label="Description" required className="sm:col-span-2">{a => <input className={inp} maxLength={200} value={form.description} onChange={e => f('description', e.target.value)} {...a} />}</Field>
            <Field label="Harmonized (HS) code" required hint="6, 8 or 10 digits, like 4901.99.0000" className="sm:col-span-2">{a => <input className={inp} maxLength={30} value={form.harmonizedCode} onChange={e => f('harmonizedCode', e.target.value)} {...a} />}</Field>
            <Field label="Unit price ($)" required>
              {a => <input type="number" inputMode="decimal" min="0" step="0.01" className={inp} value={form.unitPrice} onChange={e => f('unitPrice', e.target.value)} {...a} />}
            </Field>
            <Field label="Origin country" required>
              {a => <SearchSelect noun="country" value={form.originCountry} onChange={v => f('originCountry', v)} options={COUNTRY_CHOICES} {...a} />}
            </Field>
          </div>
        </Modal>
      )}

      {confirmId && (
        <ConfirmDeleteModal title="Delete product" message="Delete this product? This can't be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}

      {showImport && (
        <ImportCsvModal title="Import products" noun="product list" eraseLabel="Replace all my existing products"
          templateName="products_list_template.csv" headers={CSV_HEADERS} example={CSV_EXAMPLE}
          onUpload={async (csv, erase) => { const { data } = await authApi.importProducts(csv, erase); await load(); return { message: data.message || 'Products imported.' }; }}
          onClose={() => setShowImport(false)} />
      )}
    </>
  );
}
