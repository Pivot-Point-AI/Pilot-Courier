'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Package, TrendingUp, DollarSign, Truck, Users, AlertTriangle, Banknote, UserX, ArrowRight, LifeBuoy, Mail, Scale } from 'lucide-react';
import { adminApi, label, money, shortDate } from '@/admin-panel/lib/api';
import { buildReport } from '@/admin-panel/lib/analytics';
import { AreaChart, Donut } from '@/admin-panel/components/charts';
import { useAttention } from '@/admin-panel/lib/attention';
import { Empty, PageHeader, Spinner, Stat } from '@/admin-panel/components/ui';
import BarChart from '@/admin-panel/components/BarChart';
import ShipmentTable from '@/admin-panel/components/ShipmentTable';
import ShipmentDrawer from '@/admin-panel/components/ShipmentDrawer';
import { p } from '@/admin-panel/lib/paths';

const DAYS = 14;

export default function Overview() {
  const [stats, setStats] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<any>(null);
  const att = useAttention();

  const load = () => {
    adminApi.dashboard().then(r => setStats(r.data.stats)).catch(() => setFailed(true));
    adminApi.shipments({ page: 1, limit: 100 }).then(r => setRecent(r.data.shipments)).catch(() => {});
  };
  useEffect(load, []);

  // Bookings per day (paid shipments only) over the last 14 days, from the latest 100 shipments.
  const { series, complete } = useMemo(() => {
    const days: { label: string; key: string; value: number }[] = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      days.push({ label: shortDate(d), key: d.toDateString(), value: 0 });
    }
    for (const s of recent) {
      if (s.payment?.status !== 'completed') continue;
      const slot = days.find(d => d.key === new Date(s.createdAt).toDateString());
      if (slot) slot.value += 1;
    }
    const oldest = recent.length ? new Date(recent[recent.length - 1].createdAt) : null;
    const cutoff = new Date(); cutoff.setHours(0, 0, 0, 0); cutoff.setDate(cutoff.getDate() - (DAYS - 1));
    return { series: days, complete: recent.length < 100 || (oldest !== null && oldest <= cutoff) };
  }, [recent]);

  const report = useMemo(() => buildReport(recent, DAYS), [recent]);

  if (failed) return <Empty icon={AlertTriangle} title="Could not load the overview" text="Check your connection and refresh the page." />;
  if (!stats) return <Spinner />;

  const breakdown = (Object.entries(stats.statusBreakdown || {}) as [string, number][]).sort((a, b) => b[1] - a[1]);
  const totalCount = breakdown.reduce((n, [, v]) => n + v, 0) || 1;
  const others = (stats.revenueByCurrency as any[] || []).filter(r => r.currency !== 'CAD');

  const todo = [
    { href: '/queue?tab=labels', icon: AlertTriangle, n: att.labels, text: 'paid shipments are missing a label', tone: 'text-red-600 bg-red-50' },
    { href: '/queue?tab=refunds', icon: Banknote, n: att.refunds, text: 'cancelled shipments are waiting for a refund', tone: 'text-amber-700 bg-amber-50' },
    { href: '/queue?tab=guests', icon: UserX, n: att.guests, text: 'guest orders are not attached to an account', tone: 'text-slate-600 bg-slate-100' },
    { href: '/support?tab=tickets', icon: LifeBuoy, n: att.tickets, text: 'support tickets are open', tone: 'text-blue-700 bg-blue-50' },
    { href: '/support?tab=messages', icon: Mail, n: att.messages, text: 'contact messages are unread', tone: 'text-indigo-700 bg-indigo-50' },
    { href: '/adjustments', icon: Scale, n: att.adjustments, text: 'weight adjustments need attention', tone: 'text-red-600 bg-red-50' },
  ];

  return (
    <>
      <PageHeader title="Overview" sub="How the business is doing right now." />

      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
        <Stat icon={Package} label="All shipments" value={stats.totalShipments} />
        <Stat icon={TrendingUp} label="Today" value={stats.todayShipments} hint="new shipments" />
        <Stat icon={DollarSign} label="Revenue kept" value={money(stats.totalRevenue, '').trim()} hint={others.length ? `Also ${others.map(r => money(r.total, r.currency)).join(', ')}` : 'CAD, paid and not cancelled'} />
        <Stat icon={Truck} label="Active" value={stats.activeShipments} hint="paid, not yet delivered" />
        <Stat icon={Users} label="Customers" value={stats.totalUsers} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <section className="card p-5 lg:col-span-2">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-semibold text-brand-navy">Paid bookings, last {DAYS} days</h2>
            {!complete && <span className="text-xs text-slate-400">Latest 100 shipments only</span>}
          </div>
          <BarChart data={series} format={n => `${n} ${n === 1 ? 'booking' : 'bookings'}`} />
        </section>

        <section className="card p-5">
          <h2 className="font-semibold text-brand-navy mb-4">Needs you</h2>
          {!att.loaded ? <Spinner /> : todo.every(t => t.n === 0) ? (
            <p className="text-sm text-emerald-700 bg-emerald-50 rounded-lg p-3">All clear. Nothing is waiting.</p>
          ) : (
            <ul className="space-y-2">
              {todo.map(t => (
                <li key={t.href}>
                  <Link href={p(t.href)} className={`flex items-center gap-3 rounded-lg p-3 transition-colors ${t.n > 0 ? 'hover:brightness-95' : 'opacity-60'} ${t.tone}`}>
                    <t.icon className="w-4 h-4 shrink-0" aria-hidden />
                    <span className="text-[13px] flex-1"><strong className="text-base mr-1">{t.n}</strong>{t.text}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <section className="card p-5 lg:col-span-2">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-semibold text-brand-navy">Revenue per day</h2>
            <Link href={p('/reports')} className="text-[13px] font-semibold text-brand-orange hover:underline">All reports</Link>
          </div>
          <AreaChart data={report.days.map(d => ({ label: d.label, value: d.revenue }))} format={n => money(n, 'CAD')} />
        </section>
        <section className="card p-5">
          <h2 className="font-semibold text-brand-navy mb-4">Carrier share</h2>
          <Donut data={report.carriers} center={{ value: String(report.bookings), label: 'bookings' }} />
        </section>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <section className="card p-5">
          <h2 className="font-semibold text-brand-navy mb-4">Shipments by status</h2>
          <ul className="space-y-3">
            {breakdown.map(([k, n]) => (
              <li key={k}>
                <div className="flex justify-between text-[13px] mb-1"><span className="capitalize text-slate-700">{label(k)}</span><span className="font-semibold text-slate-900">{n}</span></div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-brand-navy" style={{ width: `${Math.max(2, (n / totalCount) * 100)}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card lg:col-span-2 overflow-hidden">
          <div className="px-5 pt-5 pb-3 flex items-center justify-between">
            <h2 className="font-semibold text-brand-navy">Latest shipments</h2>
            <Link href={p('/shipments')} className="text-[13px] font-semibold text-brand-orange hover:underline">View all</Link>
          </div>
          {recent.length === 0 ? <Empty title="No shipments yet" /> : <ShipmentTable rows={recent.slice(0, 6)} onOpen={setOpen} compact />}
        </section>
      </div>

      {open && <ShipmentDrawer shipment={open} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  );
}
