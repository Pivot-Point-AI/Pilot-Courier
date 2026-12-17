'use client';
import { useEffect, useState } from 'react';
import { authApi } from './api';
import { useAuthStore } from './store';

// Packages and products a signed-in customer saved under Account. They are only ever used to FILL form fields
// (as on NetParcel: "simply choose your package from the drop-down list"); nothing here submits or prices anything.

export interface SavedPackage {
  _id: string; name: string; description?: string;
  length: number; width: number; height: number; weight: number;
  dimensionUnit?: 'cm' | 'in'; weightUnit?: 'kg' | 'lbs'; specialHandling?: boolean;
}

export interface SavedProduct {
  _id: string; productName: string; productCode?: string; description?: string;
  harmonizedCode?: string; unitPrice?: number; originCountry?: string;
}

function useSavedList<T>(load: () => Promise<any>, pick: (data: any) => T[]): T[] {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    if (!isAuthenticated) { setItems([]); return; }
    let cancelled = false;
    load().then(r => { if (!cancelled) setItems(pick(r.data) || []); }).catch(() => { if (!cancelled) setItems([]); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);
  return items;
}

/** Saved packages of the signed-in user; always empty for guests. */
export const useSavedPackages = () => useSavedList<SavedPackage>(authApi.getPackages, d => d?.packages);
/** Saved products of the signed-in user; always empty for guests. */
export const useSavedProducts = () => useSavedList<SavedProduct>(authApi.getProducts, d => d?.products);

const round2 = (n: number) => String(Math.round(n * 100) / 100);

/** Form values for one package row, converted into the form's current units when the saved package uses the other ones. */
export function packageFill(sp: SavedPackage, dimUnit: 'in' | 'cm', weightUnit: 'lbs' | 'kg') {
  const fromDim = sp.dimensionUnit || 'in';
  const fromWt = sp.weightUnit || 'lbs';
  const dim = (v: number) => fromDim === dimUnit ? v : fromDim === 'in' ? v * 2.54 : v / 2.54;
  const wt = (v: number) => fromWt === weightUnit ? v : fromWt === 'lbs' ? v * 0.45359237 : v / 0.45359237;
  return {
    length: round2(dim(sp.length)), width: round2(dim(sp.width)), height: round2(dim(sp.height)),
    weight: round2(wt(sp.weight)),
    description: sp.description || sp.name || '',
    specialHandling: !!sp.specialHandling,
  };
}
