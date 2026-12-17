'use client';
import { useEffect, useState } from 'react';
import { Plus, Store, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { Button, EmptyState, Field, IconButton, LoadingRows, Modal, PageHeader, Panel, Pill, RowCard, RowCards, Select, Table, Td, Tr, inp } from '../_ui/kit';

// The platform list is netParcel's own.
const PLATFORMS = [
  'Amazon Seller Central', 'BigCommerce', 'BigCommerce2.0', 'eBay', 'Etsy', 'Magento2.0',
  'ShipHero', 'Shopify', 'Squarespace', 'Wix', 'WooCommerce',
];

const EMPTY = { platform: '', storeName: '', storeUrl: '' };

export default function StoresPage() {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<typeof EMPTY>>({});
  const [form, setForm] = useState({ ...EMPTY });

  useEffect(() => {
    authApi.getStores()
      .then(({ data }) => setStores(data.stores || []))
      .catch(() => toast.error('Could not load your stores.'))
      .finally(() => setLoading(false));
  }, []);

  const f = (field: keyof typeof EMPTY, value: string) => { setForm(p => ({ ...p, [field]: value })); setErrors(p => ({ ...p, [field]: undefined })); };
  const openAdd = () => { setErrors({}); setShowModal(true); };

  const handleSave = async () => {
    const problems: Partial<typeof EMPTY> = {};
    if (!form.platform) problems.platform = 'Choose your store platform.';
    if (!form.storeName.trim()) problems.storeName = 'Enter the store name.';
    if (!form.storeUrl.trim()) problems.storeUrl = 'Enter the store web address.';
    setErrors(problems);
    if (Object.keys(problems).length) return;
    setSaving(true);
    try {
      const { data } = await authApi.addStore({ platform: form.platform, storeName: form.storeName.trim(), storeUrl: form.storeUrl.trim() });
      setStores(data.stores || []);
      toast.success(data.message || 'Store saved. Our team will contact you to finish the integration.');
      setShowModal(false);
      setForm({ ...EMPTY });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not save the store.');
    } finally { setSaving(false); }
  };

  const handleRemove = async (id: string) => {
    setRemoving(id);
    try {
      const { data } = await authApi.deleteStore(id);
      setStores(data.stores || []);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not remove the store.');
    } finally { setRemoving(null); }
  };

  return (
    <>
      <PageHeader title="Stores" description="Tell us about your online store. Saving it does not connect it automatically: our team contacts you to finish the integration.">
        <Button variant="primary" icon={Plus} onClick={openAdd}>Add store</Button>
      </PageHeader>

      <Panel>
        {loading ? <LoadingRows rows={3} /> : stores.length === 0 ? (
          <EmptyState icon={Store} title="No stores yet" action={<Button icon={Plus} onClick={openAdd}>Add store</Button>}>
            Shopify, WooCommerce, Amazon, eBay, Etsy and other platforms are on the list.
          </EmptyState>
        ) : (
          <>
            <RowCards>
              {stores.map((s: any) => (
                <RowCard key={s._id} title={s.storeName} subtitle={s.storeUrl} badge={<Pill tone="amber">{s.status}</Pill>} facts={[['Platform', s.platform]]}
                  actions={<Button icon={Trash2} busy={removing === s._id} onClick={() => handleRemove(s._id)}>Delete</Button>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table columns={['Store', 'Platform', 'Web address', 'Status', { label: 'Actions', hidden: true }]}>
                {stores.map((s: any) => (
                  <Tr key={s._id}>
                    <Td strong>{s.storeName}</Td>
                    <Td>{s.platform}</Td>
                    <Td className="break-all">{s.storeUrl}</Td>
                    <Td><Pill tone="amber">{s.status}</Pill></Td>
                    <Td right><IconButton label={`Delete ${s.storeName}`} icon={Trash2} danger busy={removing === s._id} onClick={() => handleRemove(s._id)} /></Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </>
        )}
      </Panel>

      {showModal && (
        <Modal title="Add store" size="sm" busy={saving} onClose={() => setShowModal(false)} onSubmit={handleSave} footer={<>
          <Button onClick={() => setShowModal(false)} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" busy={saving}>Save store</Button>
        </>}>
          <div className="space-y-4">
            <Field label="Platform" required error={errors.platform}>
              {a => (
                <Select value={form.platform} onChange={e => f('platform', e.target.value)} {...a}>
                  <option value="">Select platform</option>
                  {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Store name" required error={errors.storeName}>
              {a => <input className={inp} value={form.storeName} maxLength={80} onChange={e => f('storeName', e.target.value)} placeholder="My Store" {...a} />}
            </Field>
            <Field label="Store web address" required error={errors.storeUrl}>
              {a => <input className={inp} type="url" value={form.storeUrl} maxLength={200} onChange={e => f('storeUrl', e.target.value)} placeholder="https://mystore.com" {...a} />}
            </Field>
          </div>
        </Modal>
      )}
    </>
  );
}
