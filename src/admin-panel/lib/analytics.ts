import { adminApi, shortDate } from './api';

/** Newest shipments, up to `max`, read 100 at a time. Used for the charts (the server has no reports route yet). */
export async function fetchRecent(max = 500): Promise<any[]> {
  const out: any[] = [];
  for (let page = 1; out.length < max; page++) {
    const { data } = await adminApi.shipments({ page, limit: 100 });
    out.push(...data.shipments);
    if (page >= data.pagination.pages || data.shipments.length === 0) break;
  }
  return out.slice(0, max);
}

const dayKey = (d: Date) => d.toDateString();

export interface Report {
  days: { label: string; bookings: number; revenue: number }[];
  carriers: { label: string; value: number }[];
  revenueByCarrier: { label: string; value: number }[];
  destinations: { label: string; value: number }[];
  weekdays: { label: string; value: number }[];
  scope: { label: string; value: number }[];
  bookings: number; revenue: number; average: number; cancelled: number; cancelRate: number; otherCurrency: boolean;
  complete: boolean;
}

const PAID = (s: any) => s.payment?.status === 'completed';
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const top = (m: Map<string, number>, n: number) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([label, value]) => ({ label, value }));

/** Build every chart's numbers from a list of shipments for the last `period` days. */
export function buildReport(all: any[], period: number): Report {
  const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (period - 1));
  const inRange = all.filter(s => new Date(s.createdAt) >= start);
  const paid = inRange.filter(PAID);
  const kept = paid.filter(s => !['cancelled', 'refunded'].includes(s.status));
  const cad = kept.filter(s => (s.payment?.currency || 'CAD') === 'CAD');

  const days = Array.from({ length: period }, (_, i) => {
    const d = new Date(start); d.setDate(start.getDate() + i);
    return { d, label: shortDate(d), key: dayKey(d), bookings: 0, revenue: 0 };
  });
  const byKey = new Map(days.map(x => [x.key, x]));
  for (const s of paid) { const slot = byKey.get(dayKey(new Date(s.createdAt))); if (slot) slot.bookings += 1; }
  for (const s of cad) { const slot = byKey.get(dayKey(new Date(s.createdAt))); if (slot) slot.revenue += s.payment.amount || 0; }

  const carriers = new Map<string, number>(), revCarrier = new Map<string, number>(), dest = new Map<string, number>();
  const week = WEEK.map(label => ({ label, value: 0 }));
  let domestic = 0, intl = 0;
  for (const s of paid) {
    const c = s.selectedRate?.carrierName || 'Unknown';
    carriers.set(c, (carriers.get(c) || 0) + 1);
    const to = s.recipient || {};
    const place = to.country && to.country !== 'CA' ? to.country : (to.province || 'Unknown');
    dest.set(place, (dest.get(place) || 0) + 1);
    week[new Date(s.createdAt).getDay()].value += 1;
    if (!s.recipient?.country || s.recipient.country === (s.shipper?.country || 'CA')) domestic += 1; else intl += 1;
  }
  for (const s of cad) { const c = s.selectedRate?.carrierName || 'Unknown'; revCarrier.set(c, (revCarrier.get(c) || 0) + (s.payment.amount || 0)); }

  const revenue = cad.reduce((n, s) => n + (s.payment.amount || 0), 0);
  const cancelled = inRange.filter(s => s.status === 'cancelled' && PAID(s)).length;
  const oldest = all.length ? new Date(all[all.length - 1].createdAt) : null;
  return {
    days: days.map(({ label, bookings, revenue }) => ({ label, bookings, revenue: Math.round(revenue * 100) / 100 })),
    carriers: top(carriers, 6),
    revenueByCarrier: top(revCarrier, 6).map(x => ({ ...x, value: Math.round(x.value * 100) / 100 })),
    destinations: top(dest, 6),
    weekdays: week,
    scope: [{ label: 'Domestic', value: domestic }, { label: 'International', value: intl }].filter(x => x.value > 0),
    bookings: paid.length, revenue, average: cad.length ? revenue / cad.length : 0, cancelled,
    cancelRate: paid.length ? (cancelled / paid.length) * 100 : 0,
    otherCurrency: kept.some(s => (s.payment?.currency || 'CAD') !== 'CAD'),
    complete: all.length < 500 || (oldest !== null && oldest <= start),
  };
}
