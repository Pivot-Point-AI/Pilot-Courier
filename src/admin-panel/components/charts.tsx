'use client';

export const PALETTE = ['#0c2461', '#f97316', '#2563eb', '#059669', '#d97706', '#64748b', '#0891b2', '#be123c'];

/** Area/line chart. One point per label; hover or focus a point to read its value. */
export function AreaChart({ data, format = (n: number) => String(n), color = '#0c2461' }: { data: { label: string; value: number }[]; format?: (n: number) => string; color?: string }) {
  const W = 600, H = 180, PX = 8, PT = 16, PB = 4;
  const max = Math.max(1, ...data.map(d => d.value));
  const step = data.length > 1 ? (W - PX * 2) / (data.length - 1) : 0;
  const pts = data.map((d, i) => ({ x: PX + i * step, y: PT + (1 - d.value / max) * (H - PT - PB), ...d }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = pts.length ? `${line} L${pts[pts.length - 1].x.toFixed(1)},${H - PB} L${pts[0].x.toFixed(1)},${H - PB} Z` : '';
  const every = Math.ceil(data.length / 7);
  const id = `ag-${color.replace('#', '')}`;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible" role="img" aria-label={`Chart: ${data.map(d => `${d.label} ${format(d.value)}`).join(', ')}`}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity="0.22" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        {[0.25, 0.5, 0.75].map(f => <line key={f} x1={PX} x2={W - PX} y1={PT + f * (H - PT - PB)} y2={PT + f * (H - PT - PB)} stroke="#e6e8f0" strokeDasharray="3 4" />)}
        <path d={area} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map(p => (
          <g key={p.label} className="group">
            <circle cx={p.x} cy={p.y} r="12" fill="transparent" tabIndex={0}><title>{`${p.label}: ${format(p.value)}`}</title></circle>
            <circle cx={p.x} cy={p.y} r="3" fill="#fff" stroke={color} strokeWidth="2" pointerEvents="none" />
          </g>
        ))}
      </svg>
      <div className="flex justify-between mt-1.5 px-1">
        {data.map((d, i) => <span key={d.label} className="text-[10px] text-slate-400 w-0 flex-1 text-center">{(data.length - 1 - i) % every === 0 ? d.label : ''}</span>)}
      </div>
    </div>
  );
}

/** Donut with a legend. Values are counts or amounts; the legend shows the share. */
export function Donut({ data, format = (n: number) => String(n), center }: { data: { label: string; value: number }[]; format?: (n: number) => string; center?: { value: string; label: string } }) {
  const total = data.reduce((n, d) => n + d.value, 0);
  const R = 52, C = 2 * Math.PI * R;
  let offset = 0;
  if (total === 0) return <p className="text-sm text-slate-400 py-8 text-center">No data in this period.</p>;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0 -rotate-90" role="img" aria-label={`Share: ${data.map(d => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(', ')}`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="#f1f5f9" strokeWidth="18" />
        {data.map((d, i) => {
          const len = (d.value / total) * C;
          const seg = <circle key={d.label} cx="70" cy="70" r={R} fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="18" strokeDasharray={`${Math.max(0, len - 1.5)} ${C}`} strokeDashoffset={-offset}><title>{`${d.label}: ${format(d.value)}`}</title></circle>;
          offset += len;
          return seg;
        })}
        {center && <g className="rotate-90 origin-center"><text x="70" y="68" textAnchor="middle" className="fill-slate-900" style={{ fontSize: 20, fontWeight: 700 }}>{center.value}</text><text x="70" y="84" textAnchor="middle" className="fill-slate-400" style={{ fontSize: 9 }}>{center.label}</text></g>}
      </svg>
      <ul className="flex-1 min-w-[10rem] space-y-1.5">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2 text-[13px]">
            <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} aria-hidden />
            <span className="flex-1 text-slate-700 truncate">{d.label}</span>
            <span className="font-semibold text-slate-900">{format(d.value)}</span>
            <span className="text-slate-400 w-9 text-right">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked horizontal bars. */
export function HBars({ data, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map(d => d.value));
  if (data.length === 0) return <p className="text-sm text-slate-400 py-8 text-center">No data in this period.</p>;
  return (
    <ul className="space-y-2.5">
      {data.map(d => (
        <li key={d.label}>
          <div className="flex justify-between text-[13px] mb-1"><span className="text-slate-700 truncate pr-3">{d.label}</span><span className="font-semibold text-slate-900">{format(d.value)}</span></div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-brand-navy" style={{ width: `${Math.max(3, (d.value / max) * 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
