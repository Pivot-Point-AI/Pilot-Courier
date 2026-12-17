'use client';
import { Bookmark, ChevronDown } from 'lucide-react';
import type { SavedPackage, SavedProduct } from '@/lib/saved-library';

// "Choose from saved ..." drop-downs. They only FILL the row's fields; every field stays editable, and nothing is
// submitted. The select always shows its placeholder, so the same entry can be picked again after editing a row.
// Renders nothing when the person has nothing saved (which is always the case for guests).

const sel = 'h-8 max-w-full appearance-none cursor-pointer rounded-md border border-slate-300 bg-white pl-2.5 pr-8 text-xs text-slate-800 hover:border-slate-400 '
  + 'focus:outline-none focus:border-[#00529B] focus:ring-2 focus:ring-[#00529B]/20 transition-colors';
const wrap = 'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600';
const Chevron = () => <ChevronDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />;

export function SavedPackagePicker({ items, onPick, className = '' }: {
  items: SavedPackage[]; onPick: (p: SavedPackage) => void; className?: string;
}) {
  if (!items.length) return null;
  return (
    <label className={`${wrap} ${className}`}>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Bookmark className="w-3.5 h-3.5 text-slate-500" aria-hidden />Saved packages</span>
      <span className="relative max-w-full">
      <select aria-label="Saved packages" value="" className={sel}
        onChange={e => { const p = items.find(i => i._id === e.target.value); if (p) onPick(p); }}>
        <option value="">Choose a saved package...</option>
        {items.map(i => (
          <option key={i._id} value={i._id}>
            {i.name} ({i.length}x{i.width}x{i.height} {i.dimensionUnit || 'in'}, {i.weight} {i.weightUnit || 'lbs'})
          </option>
        ))}
      </select>
      <Chevron />
      </span>
    </label>
  );
}

export function SavedProductPicker({ items, onPick, className = '' }: {
  items: SavedProduct[]; onPick: (p: SavedProduct) => void; className?: string;
}) {
  if (!items.length) return null;
  return (
    <label className={`${wrap} ${className}`}>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Bookmark className="w-3.5 h-3.5 text-slate-500" aria-hidden />Saved products</span>
      <span className="relative max-w-full">
      <select aria-label="Saved products" value="" className={sel}
        onChange={e => { const p = items.find(i => i._id === e.target.value); if (p) onPick(p); }}>
        <option value="">Choose a saved product...</option>
        {items.map(i => (
          <option key={i._id} value={i._id}>{i.productName}{i.productCode ? ` (${i.productCode})` : ''}</option>
        ))}
      </select>
      <Chevron />
      </span>
    </label>
  );
}
