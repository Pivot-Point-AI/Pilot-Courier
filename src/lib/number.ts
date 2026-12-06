/**
 * Tidy a numeric form value that carries floating-point noise (for example 0.30000001192092896 from a
 * 32-bit float) down to at most 2 decimals. Short values and anything not numeric are returned unchanged,
 * so what the customer types is never altered.
 */
export function tidyNumber(value: unknown): string {
  const text = String(value ?? '');
  if (!/^\d*\.\d{3,}$/.test(text)) return text;
  const rounded = Number(Number(text).toFixed(2));
  return Number.isFinite(rounded) ? String(rounded) : text;
}
