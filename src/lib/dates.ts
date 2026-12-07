// Pickups happen in Toronto, so "today" means the Toronto calendar date, not the UTC date
// (toISOString() flips to tomorrow every evening in Canada).
export function torontoDate(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
