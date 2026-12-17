import type { Rate } from './api';

// Also normalize saved quotes so badges from older API responses cannot imply
// that a dollar amount in one currency is cheaper than another currency.
export function prepareRates(rates: Rate[]): Rate[] {
  rates = rates.map(rate => ({
    ...rate,
    // No guessing: a missing currency stays empty and the amount is shown without a currency label.
    currency: (rate.currency || '').trim().toUpperCase(),
    transitDays: typeof rate.transitDays === 'number' && rate.transitDays > 0 ? rate.transitDays : null,
  }));
  const known = rates.map(r => r.transitDays).filter((d): d is number => d !== null);
  const fastestDays = known.length ? Math.min(...known) : null;
  const currencies = [...new Set(rates.map(r => r.currency))].sort();
  return currencies.flatMap(currency => {
    const group = rates.filter(r => r.currency === currency).sort((a, b) => a.totalCharge - b.totalCharge);
    return group.map((r, i) => ({ ...r, isCheapest: i === 0, isFastest: r.transitDays !== null && r.transitDays === fastestDays, isBestValue: i === 0 }));
  });
}

// The carrier's list ("retail") price, only when it really is higher than what the customer pays.
// Display only: it never changes the charged price.
export function retailPriceToShow(rate: Pick<Rate, 'totalCharge' | 'tariffPrice'>): number | null {
  const retail = rate.tariffPrice;
  return typeof retail === 'number' && Number.isFinite(retail) && retail > 0 && retail > rate.totalCharge ? retail : null;
}

// "3 business days", or null when the carrier gave no transit time (show nothing rather than a guess).
// A service name that already promises days ("FedEx 2nd Day", "2Day") would clash with a different count
// from the carrier ("2nd Day in 1 day"), so for those we show the estimated delivery date only.
export function formatTransit(days: number | null | undefined, serviceName?: string, unit: 'business' | 'calendar' = 'business'): string | null {
  if (serviceName && /\b\d\s*(?:st|nd|rd|th)?\s*-?\s*day\b/i.test(serviceName)) return null;
  return typeof days === 'number' && days > 0 ? `${days} ${unit === 'calendar' ? '' : 'business '}day${days !== 1 ? 's' : ''}` : null;
}

export function formatDeliveryDate(value: string): string {
  const day = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return value;
  const date = new Date(`${day}T12:00:00Z`);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) return value;
  return date.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** The delivery date to show, or undefined for none. A Sunday date is never shown (business days only). */
export function showableDeliveryDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  const day = value.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    const date = new Date(`${day}T12:00:00Z`);
    if (!isNaN(date.getTime()) && date.getUTCDay() === 0) return undefined;
  }
  return value;
}
