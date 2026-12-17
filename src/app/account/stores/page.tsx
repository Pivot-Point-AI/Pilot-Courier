'use client';
import { useEffect, useState } from 'react';
import { Plus, X, Store, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';

const inp = 'w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-[#00529B] bg-white';
const lbl = 'block text-xs text-gray-500 mb-1';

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
  const [form, setForm] = useState({ ...EMPTY });

  useEffect(() => {
    authApi.getStores()
      .then(({ data }) => setStores(data.stores || []))
      .catch(() => toast.error('Could not load your stores.'))
      .finally(() => setLoading(false));
  }, []);

  const f = (field: string, value: string) => setForm(p => ({ ...p, [field]: value }));

  const handleSave = async () => {
    if (!form.platform || !form.storeName.trim() || !form.storeUrl.trim()) {
      toast.error('Platform, store name and store URL are required.'); return;
    }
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
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Manage Stores</h2>
        <button onClick={() => setShowModal(true)}
          className="px-4 py-1.5 text-xs font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center justify-center gap-1.5 w-full sm:w-auto">
          <Plus className="w-3.5 h-3.5" /> Add New Store +
        </button>
      </div>

      <div className="px-6 py-6">
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin text-[#00529B]" />
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              <span className="font-bold text-lg text-gray-700 mr-2">{stores.length}</span>
              <span className="font-semibold">Stores Saved</span>
            </p>
            {stores.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Store', 'Platform', 'URL', 'Status', ''].map(h => (
                        <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {stores.map((s: any) => (
                      <tr key={s._id}>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <Store className="w-4 h-4 text-[#00529B] flex-shrink-0" />
                            <span className="font-semibold text-gray-800 truncate">{s.storeName}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600">{s.platform}</td>
                        <td className="px-3 py-3 text-xs text-gray-500 break-all">{s.storeUrl}</td>
                        <td className="px-3 py-3"><span className="text-xs px-2 py-0.5 rounded bg-yellow-100 text-yellow-700 font-medium whitespace-nowrap">{s.status}</span></td>
                        <td className="px-3 py-3 text-right">
                          <button onClick={() => handleRemove(s._id)} disabled={removing === s._id}
                            className="text-xs text-red-500 hover:text-red-700 disabled:opacity-50">
                            {removing === s._id ? 'Removing...' : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs text-gray-400">
              Saving a store does not connect it automatically. Our team will contact you to finish the integration.
            </p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Add New Store">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Add New Store</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close"><X className="w-5 h-5 text-gray-400 hover:text-gray-600" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label htmlFor="store-platform" className={lbl}>Platform <span className="text-red-500">*</span></label>
                <select id="store-platform" className={inp} value={form.platform} onChange={e => f('platform', e.target.value)}>
                  <option value="">--Select Cart--</option>
                  {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="store-name" className={lbl}>Store Name <span className="text-red-500">*</span></label>
                <input id="store-name" className={inp} value={form.storeName} maxLength={80} onChange={e => f('storeName', e.target.value)} placeholder="My Store" />
              </div>
              <div>
                <label htmlFor="store-url" className={lbl}>Store URL <span className="text-red-500">*</span></label>
                <input id="store-url" className={inp} value={form.storeUrl} maxLength={200} onChange={e => f('storeUrl', e.target.value)} placeholder="https://mystore.com" />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 justify-end px-5 py-4 border-t border-gray-100">
              <button onClick={() => setShowModal(false)}
                className="px-5 py-2 text-sm border border-gray-300 rounded text-gray-600 hover:border-gray-400 flex-1 sm:flex-initial">Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="px-6 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 disabled:opacity-60 flex items-center justify-center gap-2 flex-1 sm:flex-initial">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Store
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
