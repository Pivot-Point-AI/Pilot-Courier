'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Banknote, CheckCircle2, FileWarning, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi, apiMessage, money, when } from '@/admin-panel/lib/api';
import { needsRefund, useAttention } from '@/admin-panel/lib/attention';
import { Empty, PageHeader, Spinner, StatusBadge, Tabs } from '@/admin-panel/components/ui';
import ShipmentTable from '@/admin-panel/components/ShipmentTable';
import ShipmentDrawer from '@/admin-panel/components/ShipmentDrawer';
import { useDialog } from '@/admin-panel/components/Dialog';
import { p } from '@/admin-panel/lib/paths';

type Tab = 'labels' | 'refunds' | 'guests';
const COPY: Record<Tab, { title: string; text: string }> = {
  labels: { title: 'Paid, but no label', text: 'The customer paid and the carrier label was not made. Open one and use Retry label. If the carrier gave no answer, check the carrier portal first so a parcel is not booked twice.' },
  refunds: { title: 'Cancelled, refund not paid', text: 'Cancelled shipments the customer paid for. Same-day cancellations are due in full. For later days, ask the carrier whether it returns its cost, then refund the matching amount.' },
  guests: { title: 'Guest orders not attached to an account', text: 'Paid guest shipments, oldest payment first. Use these to follow up, or send the label to the booking email by hand.' },
};

function QueueInner() {
  const router = useRouter();
  const params = useSearchParams();
  const tab = (['labels', 'refunds', 'guests'].includes(params.get('tab') || '') ? params.get('tab') : 'labels') as Tab;
  const att = useAttention();
  const dialog = useDialog();
  const [rows, setRows] = useState<any[] | null>(null);
  const [open, setOpen] = useState<any>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setRows(null);
    try {
      if (tab === 'labels') setRows((await adminApi.shipments({ status: 'label_pending', limit: 100 })).data.shipments);
      else if (tab === 'refunds') setRows(((await adminApi.shipments({ status: 'cancelled', limit: 100 })).data.shipments as any[]).filter(needsRefund));
      else setRows((await adminApi.unclaimed()).data.shipments);
    } catch { setRows([]); toast.error('Could not load this list.'); }
  }, [tab]);
  useEffect(() => { load(); }, [load]);

  const changed = () => { load(); att.refresh(); };

  // The guest list holds only the fields staff need to follow up; open the full record on demand.
  const openGuest = async (g: any) => {
    setBusy(g._id);
    try {
      const { data } = await adminApi.shipments({ search: g.shipmentNumber, limit: 5 });
      const full = (data.shipments as any[]).find(x => x._id === g._id);
      if (full) setOpen(full); else toast.error('Could not open this shipment.');
    } catch (err) { toast.error(apiMessage(err, 'Could not open this shipment.')); }
    finally { setBusy(null); }
  };

  const sendLabel = async (g: any) => {
    if (!await dialog.confirm({ title: 'Email the label?', message: `The label for ${g.shipmentNumber} will be sent to ${g.guestEmail}.`, confirmLabel: 'Send label' })) return;
    setBusy(g._id);
    try { await adminApi.releaseLabel(g._id); toast.success('Label emailed.'); changed(); }
    catch (err) { toast.error(apiMessage(err, 'Could not send the label.')); }
    finally { setBusy(null); }
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'labels', label: 'Missing labels', count: att.labels },
    { id: 'refunds', label: 'Refunds to pay', count: att.refunds },
    { id: 'guests', label: 'Guest orders', count: att.guests },
  ];
  const icon = tab === 'labels' ? FileWarning : tab === 'refunds' ? Banknote : UserX;

  return (
    <>
      <PageHeader title="Work queue" sub="Everything that needs a person today." />
      <Tabs tabs={tabs} value={tab} onChange={t => router.replace(p(`/queue?tab=${t}`))} />
      <p className="text-sm text-slate-500 mb-4 max-w-3xl"><strong className="text-slate-700">{COPY[tab].title}.</strong> {COPY[tab].text}</p>

      <div className="card overflow-hidden">
        {rows === null ? <Spinner /> : rows.length === 0 ? <Empty icon={CheckCircle2} title="Nothing waiting here" text="This list is clear." /> : tab !== 'guests' ? (
          <ShipmentTable rows={rows} onOpen={setOpen} showCancellation={tab === 'refunds'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['Shipment', 'Email', 'Phone', 'Service', 'Paid', 'Paid at', 'Status', 'Reminders', ''].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(g => (
                  <tr key={g._id} className="row-link" onClick={() => openGuest(g)}>
                    <td className="td whitespace-nowrap font-mono text-xs font-semibold text-brand-navy">{g.shipmentNumber}</td>
                    <td className="td whitespace-nowrap">{g.guestEmail || '—'}</td>
                    <td className="td whitespace-nowrap">{g.guestPhone || '—'}</td>
                    <td className="td whitespace-nowrap">{(g.selectedRate?.serviceName || "").toLowerCase().startsWith((g.selectedRate?.carrierName || "~").toLowerCase()) ? g.selectedRate?.serviceName : `${g.selectedRate?.carrierName ?? ""} ${g.selectedRate?.serviceName ?? ""}`.trim()}</td>
                    <td className="td font-semibold whitespace-nowrap">{money(g.payment?.amount, g.payment?.currency)}</td>
                    <td className="td text-xs text-slate-400 whitespace-nowrap">{when(g.payment?.paidAt)}</td>
                    <td className="td whitespace-nowrap"><StatusBadge status={g.status} /></td>
                    <td className="td">{g.guestRemindersSent ?? 0}</td>
                    <td className="td" onClick={e => e.stopPropagation()}>
                      {g.guestEmail && g.status !== 'label_pending' && <button className="btn btn-outline !h-8 whitespace-nowrap" disabled={busy === g._id} onClick={() => sendLabel(g)}>Send label</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {open && <ShipmentDrawer shipment={open} onClose={() => setOpen(null)} onChanged={changed} />}
    </>
  );
}

export default function Queue() {
  return <Suspense fallback={<Spinner />}><QueueInner /></Suspense>;
}
