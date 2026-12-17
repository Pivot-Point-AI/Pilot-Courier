'use client';

/** A small accessible bar chart: one bar per label, value shown on hover/focus and listed in the table below for screen readers. */
export default function BarChart({ data, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map(d => d.value));
  const H = 140;
  return (
    <div>
      <div className="flex items-end gap-1.5 sm:gap-2" style={{ height: H }} role="img" aria-label={`Bar chart: ${data.map(d => `${d.label} ${format(d.value)}`).join(', ')}`}>
        {data.map(d => {
          const h = d.value === 0 ? 3 : Math.max(6, Math.round((d.value / max) * (H - 8)));
          return (
            <div key={d.label} className="group flex-1 flex flex-col justify-end h-full relative">
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full px-1.5 py-0.5 rounded bg-brand-navy text-white text-[11px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">{format(d.value)}</span>
              <div className={`w-full rounded-t-md transition-colors ${d.value === 0 ? 'bg-slate-200' : 'bg-brand-navy group-hover:bg-brand-orange'}`} style={{ height: h }} />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 sm:gap-2 mt-2">
        {data.map((d, i) => <span key={d.label} className="flex-1 text-center text-[10px] text-slate-400">{data.length <= 8 || (data.length - 1 - i) % 2 === 0 ? d.label : ''}</span>)}
      </div>
    </div>
  );
}
