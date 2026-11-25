import type { Rate } from './api';

// Also normalize saved quotes so badges from older API responses cannot imply
// that a dollar amount in one currency is cheaper than another currency.
export function prepareRates(rates: Rate[]): Rate[] {
  rates = rates.map(rate => ({
    ...rate,
    currency: (rate.currency || 'CAD').trim().toUpperCase(),
    transitDays: typeof rate.transitDays === 'number' && rate.transitDays > 0 ? rate.transitDays : null,
  }));
  const known = rates.map(r => r.transitDays).filter((d): d is number => d !== null);
  const fastestDays = known.length ? Math.min(...known) : null;
  const currencies = [...new Set(rates.map(r => r.currency))].sort();
  return currencies.flatMap(currency => {
    const group = rates.filter(r => r.currency === currency).sort((a, b) => a.totalCharge - b.totalCharge);
    const timed = group.filter(r => r.transitDays !== null);
    const best = timed.length
      ? timed.reduce((a, b) => a.totalCharge / Math.max(a.transitDays as number, 1) < b.totalCharge / Math.max(b.transitDays as number, 1) ? a : b)
      : null;
    return group.map((r, i) => ({ ...r, isCheapest: i === 0, isFastest: r.transitDays !== null && r.transitDays === fastestDays, isBestValue: r === best }));
  });
}

// "3 business days", or null when the carrier gave no transit time (show nothing rather than a guess).
// A service name that already promises days ("FedEx 2nd Day", "2Day") would clash with a different count
// from the carrier ("2nd Day in 1 day"), so for those we show the estimated delivery date only.
export function formatTransit(days: number | null | undefined, serviceName?: string): string | null {
  if (serviceName && /\b\d\s*(?:st|nd|rd|th)?\s*-?\s*day\b/i.test(serviceName)) return null;
  return typeof days === 'number' && days > 0 ? `${days} business day${days !== 1 ? 's' : ''}` : null;
}

export function formatDeliveryDate(value: string): string {
  const day = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return value;
  const date = new Date(`${day}T12:00:00Z`);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) return value;
  return date.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}
