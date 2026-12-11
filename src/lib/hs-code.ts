/**
 * netParcel only accepts a Harmonized System code written as ####.##, ####.##.##, ####.##.#### or ####.##.##.##.
 * Anything else is rejected AFTER the customer has paid, so it is checked, and tidied where that is unambiguous,
 * before the booking is created.
 *
 *   "490199"      -> "4901.99"
 *   "4901 99 00"  -> "4901.99.00"
 *   "4901.99"     -> "4901.99"
 *   "49"          -> null
 */
export function normalizeHsCode(value: unknown): string | null {
  const raw = String(value ?? '').trim();
  if (/^\d{4}\.\d{2}(\.\d{2}(\.\d{2})?|\.\d{4})?$/.test(raw)) return raw;
  if (!/^[\d\s.\-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 6) return `${digits.slice(0, 4)}.${digits.slice(4)}`;
  if (digits.length === 8) return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
  if (digits.length === 10) return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
  return null;
}

/**
 * UPS, Purolator, FedEx, DHL and Asendia refuse a shipment to the US, after payment, unless every product has a
 * 10-digit HTS code. Checked here before the customer pays.
 */
export const requiresTenDigitHts = (destinationCountry: unknown, carrierName: unknown): boolean =>
  String(destinationCountry || '').toUpperCase() === 'US' && /ups|purolator|fedex|dhl|asendia/i.test(String(carrierName || ''));

export const hasTenDigits = (hsCode: unknown): boolean => String(hsCode ?? '').replace(/\D/g, '').length === 10;
