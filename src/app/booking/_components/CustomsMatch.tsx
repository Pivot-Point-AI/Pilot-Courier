'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { ProductRow } from '../_lib/types';

export function CustomsMatch({ product, update }: { product: ProductRow; update: (id: string, field: keyof ProductRow, value: any) => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  useEffect(() => { api.get('/customs/items').then(r => setItems(r.data.items)).catch(() => setItems([])); }, []);
  const matches = items.filter(i => `${i.name} ${i.keywords.join(' ')}`.toLowerCase().includes(query.toLowerCase())).slice(0, 30);
  return <div className="space-y-2">
    <input aria-label="Find a common item" placeholder="Find item, e.g. ladies coat" value={query} onChange={e => setQuery(e.target.value)} className="w-full border rounded p-2 text-xs" />
    <select aria-label="Closest matching item" value={product.catalogueId || ''} onChange={e => { update(product.id, 'catalogueId', e.target.value); update(product.id, 'hsCode', ''); }} className="w-full border rounded p-2 text-xs">
      <option value="">Staff will confirm customs details</option>
      {items.filter(i => i.id === product.catalogueId || matches.includes(i)).map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
    </select>
    {(['material', 'audience'] as const).map(field => <input key={field} aria-label={field === 'material' ? 'Material if relevant' : 'For whom if relevant'} placeholder={field === 'material' ? 'Material, if relevant' : 'Men, women or children, if relevant'} value={product[field] || ''} onChange={e => update(product.id, field, e.target.value)} className="w-full border rounded p-2 text-xs" />)}
    <details><summary className="text-xs cursor-pointer">I want to choose a code myself</summary><a href="https://hts.usitc.gov/" target="_blank" rel="noreferrer" className="text-xs underline">Look up US customs codes</a><input aria-label="Optional customs code" value={product.hsCode} onChange={e => { update(product.id, 'catalogueId', ''); update(product.id, 'hsCode', e.target.value); }} className="w-full border rounded p-2 text-xs" /></details>
    <p className="text-xs text-gray-500">If a match needs confirmation, you can pay now. We will confirm customs details and email your label shortly.</p>
  </div>;
}
