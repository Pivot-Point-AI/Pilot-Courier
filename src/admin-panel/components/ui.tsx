'use client';
import { Loader2, type LucideIcon } from 'lucide-react';

export function Spinner() {
  return <div className="flex justify-center py-16" role="status" aria-label="Loading"><Loader2 className="w-7 h-7 animate-spin text-brand-orange" /></div>;
}

export function Empty({ icon: Icon, title, text }: { icon?: LucideIcon; title: string; text?: string }) {
  return (
    <div className="text-center py-16 px-6">
      {Icon && <div className="mx-auto mb-3 w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center"><Icon className="w-5 h-5 text-slate-400" /></div>}
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {text && <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">{text}</p>}
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end gap-3 mb-6">
      <div className="flex-1 min-w-[12rem]">
        <h1 className="text-[22px] leading-7 font-bold text-brand-navy tracking-tight">{title}</h1>
        {sub && <p className="text-sm text-slate-500 mt-0.5">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

const TONE: Record<string, { chip: string; dot: string }> = {
  blue: { chip: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  green: { chip: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  red: { chip: 'bg-red-50 text-red-700', dot: 'bg-red-500' },
  amber: { chip: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  slate: { chip: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  indigo: { chip: 'bg-indigo-50 text-indigo-700', dot: 'bg-indigo-500' },
};
const STATUS_TONE: Record<string, string> = {
  quote: 'slate', pending_payment: 'amber', paid: 'blue', label_pending: 'red', label_generated: 'indigo', pickup_scheduled: 'indigo',
  in_transit: 'blue', out_for_delivery: 'blue', delivered: 'green', cancelled: 'slate', refund_requested: 'amber', refunded: 'slate',
};
export function Chip({ tone = 'slate', children }: { tone?: string; children: React.ReactNode }) {
  const t = TONE[tone] || TONE.slate;
  return <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold capitalize whitespace-nowrap ${t.chip}`}><span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />{children}</span>;
}
export function StatusBadge({ status }: { status?: string }) {
  return <Chip tone={STATUS_TONE[status || ''] || 'slate'}>{(status || '').replace(/_/g, ' ')}</Chip>;
}

export function Stat({ icon: Icon, label, value, hint, tone = 'text-brand-orange' }: { icon: LucideIcon; label: string; value: React.ReactNode; hint?: string; tone?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <Icon className={`w-4 h-4 ${tone}`} aria-hidden />
      </div>
      <p className="text-[26px] leading-8 font-bold text-brand-navy">{value}</p>
      {hint && <p className="text-xs text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-[color:var(--line)] mb-4 overflow-x-auto">
      {tabs.map(t => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors ${value === t.id ? 'border-brand-orange text-brand-navy' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
          {t.label}
          {t.count !== undefined && <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[11px] ${t.count > 0 ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-500'}`}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="px-4 py-3 border-t border-[color:var(--line)] flex items-center justify-between text-xs text-slate-500">
      <span>{total} {total === 1 ? 'result' : 'results'}</span>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <button className="btn btn-outline !h-8" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-outline !h-8" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}

export function downloadCsv(filename: string, rows: (string | number | undefined | null)[][]) {
  // Quote every cell, and neutralise spreadsheet formulas in text that starts with = + - @
  const cell = (v: any) => {
    let s = v === undefined || v === null ? '' : String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const blob = new Blob([rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
