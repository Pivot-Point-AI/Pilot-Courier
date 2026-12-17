'use client';
import type { SavedPackage, SavedProduct } from '@/lib/saved-library';

// "Choose from saved ..." drop-downs. They only FILL the row's fields; every field stays editable, and nothing is
// submitted. The select always shows its placeholder, so the same entry can be picked again after editing a row.
// Renders nothing when the person has nothing saved (which is always the case for guests).

const sel = 'border border-gray-200 rounded-md px-2 py-1 text-xs text-gray-600 bg-white focus:outline-none focus:border-brand-navy max-w-full';

export function SavedPackagePicker({ items, onPick, className = '' }: {
  items: SavedPackage[]; onPick: (p: SavedPackage) => void; className?: string;
}) {
  if (!items.length) return null;
  return (
    <label className={`flex items-center gap-2 text-[11px] text-gray-500 ${className}`}>
      <span className="whitespace-nowrap">Saved packages</span>
      <select aria-label="Saved packages" value="" className={sel}
        onChange={e => { const p = items.find(i => i._id === e.target.value); if (p) onPick(p); }}>
        <option value="">Choose a saved package...</option>
        {items.map(i => (
          <option key={i._id} value={i._id}>
            {i.name} ({i.length}x{i.width}x{i.height} {i.dimensionUnit || 'in'}, {i.weight} {i.weightUnit || 'lbs'})
          </option>
        ))}
      </select>
    </label>
  );
}

export function SavedProductPicker({ items, onPick, className = '' }: {
  items: SavedProduct[]; onPick: (p: SavedProduct) => void; className?: string;
}) {
  if (!items.length) return null;
  return (
    <label className={`flex items-center gap-2 text-[11px] text-gray-500 ${className}`}>
      <span className="whitespace-nowrap">Saved products</span>
      <select aria-label="Saved products" value="" className={sel}
        onChange={e => { const p = items.find(i => i._id === e.target.value); if (p) onPick(p); }}>
        <option value="">Choose a saved product...</option>
        {items.map(i => (
          <option key={i._id} value={i._id}>{i.productName}{i.productCode ? ` (${i.productCode})` : ''}</option>
        ))}
      </select>
    </label>
  );
}
