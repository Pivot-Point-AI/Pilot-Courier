'use client';
import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Banknote, Percent, ShoppingBag, XCircle } from 'lucide-react';
import { money } from '@/admin-panel/lib/api';
import { buildReport, fetchRecent } from '@/admin-panel/lib/analytics';
import { PageHeader, Spinner, Stat } from '@/admin-panel/components/ui';
import BarChart from '@/admin-panel/components/BarChart';
import { AreaChart, Donut, HBars } from '@/admin-panel/components/charts';

const PERIODS = [7, 14, 30, 90];

function Panel({ title, sub, children, className = '' }: { title: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h2 className="font-semibold text-brand-navy">{title}</h2>
      {sub && <p className="text-xs text-slate-400 mb-4">{sub}</p>}
      {!sub && <div className="mb-4" />}
      {children}
    </section>
  );
}

export default function Reports() {
  const [all, setAll] = useState<any[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [period, setPeriod] = useState(30);

  useEffect(() => { fetchRecent(500).then(setAll).catch(() => setFailed(true)); }, []);
  const r = useMemo(() => (all ? buildReport(all, period) : null), [all, period]);

  if (failed) return <p className="text-red-600 text-sm">Could not load the report. Refresh the page to try again.</p>;
  if (!r) return <Spinner />;
  const cad = (n: number) => money(n, 'CAD');

  return (
    <>
      <PageHeader title="Reports" sub="Paid bookings only. Cancelled shipments are left out of revenue.">
        <div role="group" aria-label="Period" className="inline-flex rounded-lg border border-slate-300 bg-white overflow-hidden">
          {PERIODS.map(p => (
            <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)} className={`h-9 px-3.5 text-[13px] font-semibold transition-colors ${period === p ? 'bg-brand-navy text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{p} days</button>
          ))}
        </div>
      </PageHeader>

      {!r.complete && <p className="text-[13px] bg-amber-50 text-amber-800 rounded-lg px-3 py-2 mb-4">This period has more than 500 shipments, so the charts cover the latest 500 only.</p>}
      {r.otherCurrency && <p className="text-[13px] bg-slate-100 text-slate-600 rounded-lg px-3 py-2 mb-4">Revenue counts Canadian dollar bookings only. Bookings in other currencies are in the counts, not in the money.</p>}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
        <Stat icon={ShoppingBag} label="Paid bookings" value={r.bookings} hint={`last ${period} days`} />
        <Stat icon={Banknote} label="Revenue kept" value={cad(r.revenue).replace(' CAD', '')} hint="CAD, not cancelled" />
        <Stat icon={BarChart3} label="Average booking" value={cad(r.average).replace(' CAD', '')} hint="CAD" />
        <Stat icon={Percent} label="Cancellation rate" value={`${r.cancelRate.toFixed(1)}%`} hint={`${r.cancelled} of ${r.bookings} bookings`} tone="text-red-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Panel title="Revenue per day" sub="Canadian dollars, paid and not cancelled"><AreaChart data={r.days.map(d => ({ label: d.label, value: d.revenue }))} format={cad} /></Panel>
        <Panel title="Bookings per day" sub="Paid bookings"><BarChart data={r.days.map(d => ({ label: d.label, value: d.bookings }))} format={n => `${n} ${n === 1 ? 'booking' : 'bookings'}`} /></Panel>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Panel title="Carrier share" sub="By number of bookings"><Donut data={r.carriers} center={{ value: String(r.bookings), label: 'bookings' }} /></Panel>
        <Panel title="Revenue by carrier" sub="Canadian dollars"><Donut data={r.revenueByCarrier} format={cad} /></Panel>
        <Panel title="Domestic and international"><Donut data={r.scope} center={{ value: String(r.scope.reduce((n, x) => n + x.value, 0)), label: 'bookings' }} /></Panel>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Top destinations" sub="Province in Canada, country elsewhere"><HBars data={r.destinations} format={n => `${n}`} /></Panel>
        <Panel title="Busiest days of the week" sub="Bookings by the day they were made"><BarChart data={r.weekdays} format={n => `${n} ${n === 1 ? 'booking' : 'bookings'}`} /></Panel>
      </div>
    </>
  );
}
