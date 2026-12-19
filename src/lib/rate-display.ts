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

// Transit is shown in business days only, never as a delivery date. A count worked out from calendar dates
// ('calendar') is not business days, so nothing is shown for it.
export function formatTransit(days: number | null | undefined, unit: 'business' | 'calendar' = 'business'): string | null {
  return unit === 'business' && typeof days === 'number' && days > 0 ? `${days} business day${days !== 1 ? 's' : ''}` : null;
}
