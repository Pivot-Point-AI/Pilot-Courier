import type { Address } from '@/lib/api';

// ─── Package row ────────────────────────────────────────────────────────────
export interface PkgRow {
  id: string;
  length: string; width: string; height: string;
  weight: string;
  insuranceAmount: string;
  specialHandling: boolean;
  freightClass?: string;
  description: string;
}

export const mkPkg = (): PkgRow => ({
  id: Math.random().toString(36).slice(2),
  length: '1', width: '1', height: '1', weight: '1',
  insuranceAmount: '0.00', specialHandling: false, description: '',
});

// ─── Product row (customs invoice) ──────────────────────────────────────────
export interface ProductRow {
  id: string;
  quantity: string;
  description: string;
  hsCode: string;
  sku: string; // optional product code / SKU, sent to the carrier on the customs invoice
  catalogueId?: string;
  material?: string;
  audience?: string;
  madeIn: string;
  cusma: boolean;
  section232: boolean;
  // netParcel's Section 232 modal: which country the steel/aluminum was smelted or poured in, and what
  // percentage of the product's value it makes up. Empty/'0' until the modal is saved for this row.
  countryOfSmelt: string;
  metalPercent: string;
  unitPrice: string;
}

/** Letters, digits, - _ and single spaces only, at most 50 characters (matches the server's rule for the SKU). */
export const cleanSku = (v: string): string => String(v ?? '').replace(/[^A-Za-z0-9_\- ]/g, '').replace(/\s{2,}/g, ' ').slice(0, 50);

export const mkProduct = (madeIn = ''): ProductRow => ({
  id: Math.random().toString(36).slice(2),
  quantity: '1', description: '', hsCode: '', sku: '', madeIn,
  cusma: false, section232: false, countryOfSmelt: '', metalPercent: '0', unitPrice: '0.00',
});

export const EMPTY: Address = {
  name: '', company: '', street: '', street2: '',
  city: '', province: '', postalCode: '', country: '',
  phone: '', email: '', isResidential: false, addressType: 'consumer',
};

// New-shipment defaults: ship from a business, to a residential consumer
export const DEFAULT_SHIPPER: Address = { ...EMPTY, addressType: 'business' };
export const DEFAULT_RECIPIENT: Address = { ...EMPTY, addressType: 'consumer', isResidential: true };
