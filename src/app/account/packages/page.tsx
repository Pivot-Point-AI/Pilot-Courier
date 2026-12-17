'use client';
import { useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { Box, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSettingsForForm } from '@/lib/user-settings';
import { ConfirmDeleteModal } from '../_saved-items/ui';
import { Button, Checkbox, EmptyState, Field, IconButton, LoadingRows, Modal, PageHeader, Panel, Pill, RowCard, RowCards, Table, Td, Tr, inp } from '../_ui/kit';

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
    <Field label={`${label} (${unit})`} required>
      {a => <input type="number" inputMode="decimal" min="0.01" step="0.01" className={inp} value={form[field]} onChange={e => f(field, e.target.value)} {...a} />}
    </Field>
  );
  const size = (p: any) => `${p.length} × ${p.width} × ${p.height} ${p.dimensionUnit || ''}`;

  return (
    <>
      <PageHeader title="Packages" description="Save the boxes you use often. When you quote or book, pick one from the list instead of typing its size and weight.">
        <Button variant="primary" icon={Plus} onClick={openAdd}>Add package</Button>
      </PageHeader>

      <Panel>
        {loading ? <LoadingRows /> : packages.length === 0 ? (
          <EmptyState icon={Box} title="No saved packages yet" action={<Button icon={Plus} onClick={openAdd}>Add package</Button>}>
            Add a box once, and its dimensions and weight fill in for you on your next quote.
          </EmptyState>
        ) : (
          <>
            <RowCards>
              {packages.map((p: any) => (
                <RowCard key={p._id} onOpen={() => openEdit(p)} title={p.name} subtitle={p.description} badge={p.specialHandling ? <Pill tone="orange">Special handling</Pill> : undefined}
                  facts={[['Size (L × W × H)', size(p)], ['Weight', `${p.weight} ${p.weightUnit || ''}`]]}
                  actions={<>
                    <Button icon={Pencil} onClick={() => openEdit(p)}>Edit</Button>
                    <Button icon={Trash2} onClick={() => setConfirmId(p._id)}>Delete</Button>
                  </>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table columns={['Name', 'Description', 'Size (L × W × H)', 'Weight', 'Special handling', { label: 'Actions', hidden: true }]}>
                {packages.map((p: any) => (
                  <Tr key={p._id} onOpen={() => openEdit(p)}>
                    <Td strong>{p.name}</Td>
                    <Td>{p.description}</Td>
                    <Td nowrap className="tabular-nums">{size(p)}</Td>
                    <Td nowrap className="tabular-nums">{p.weight} {p.weightUnit}</Td>
                    <Td>{p.specialHandling ? <Pill tone="orange">Yes</Pill> : 'No'}</Td>
                    <Td right nowrap>
                      <IconButton label={`Edit ${p.name}`} icon={Pencil} onClick={() => openEdit(p)} />
                      <IconButton label={`Delete ${p.name}`} icon={Trash2} danger onClick={() => setConfirmId(p._id)} />
                    </Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </>
        )}
      </Panel>

      {modal && (
        <Modal title={modal.id ? 'Edit package' : 'Add package'} busy={saving} onClose={closeModal} onSubmit={handleSave} error={formError} footer={<>
          <Button onClick={closeModal} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" busy={saving}>Save package</Button>
        </>}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Package name" required>{a => <input className={inp} maxLength={60} value={form.name} onChange={e => f('name', e.target.value)} {...a} />}</Field>
            <Field label="Description" required>{a => <input className={inp} maxLength={120} value={form.description} onChange={e => f('description', e.target.value)} {...a} />}</Field>
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {numField('length', 'Length', modal.dim)}
            {numField('width', 'Width', modal.dim)}
            {numField('height', 'Height', modal.dim)}
            {numField('weight', 'Weight', modal.wt)}
          </div>
          <div className="mt-4"><Checkbox label="Needs special handling" checked={form.specialHandling} onChange={e => f('specialHandling', e.target.checked)} /></div>
        </Modal>
      )}

      {confirmId && (
        <ConfirmDeleteModal title="Delete package" message="Delete this saved package? This can't be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}
    </>
  );
}
