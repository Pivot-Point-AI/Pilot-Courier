'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Mail, ShieldOff, ShieldCheck } from 'lucide-react';
import { adminApi, apiMessage, money, when } from '@/admin-panel/lib/api';
import { p } from '@/admin-panel/lib/paths';
import SideDrawer, { Block, Row } from './SideDrawer';
import { Chip, Spinner, StatusBadge } from './ui';
import { useDialog } from './Dialog';

const TICKET_TONE: Record<string, string> = { open: 'amber', in_progress: 'blue', closed: 'slate' };

export default function CustomerDrawer({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const dialog = useDialog();
  const [data, setData] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setData((await adminApi.customer(id)).data); setFailed(false); } catch { setFailed(true); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const c = data?.customer;
  const toggle = async () => {
    const turningOff = c.isActive;
    const ok = await dialog.confirm(turningOff
      ? { title: `Deactivate ${c.firstName} ${c.lastName}?`, message: 'They will not be able to sign in. Their shipments and history are kept, and you can reactivate the account at any time.', confirmLabel: 'Deactivate', tone: 'danger' }
      : { title: `Reactivate ${c.firstName} ${c.lastName}?`, message: 'They will be able to sign in again.', confirmLabel: 'Reactivate' });
    if (!ok) return;
    setBusy(true);
    try { const r = await adminApi.setCustomerActive(id, !c.isActive); toast.success(r.data.message); await load(); onChanged(); }
    catch (err) { toast.error(apiMessage(err, 'Could not change this account.')); }
    finally { setBusy(false); }
  };

  return (
    <SideDrawer title={c ? `${c.firstName} ${c.lastName}` : 'Customer'} subtitle={c && <span className="flex items-center gap-2">{c.isActive ? <Chip tone="green">Active</Chip> : <Chip tone="red">Deactivated</Chip>}{c.emailVerified ? <Chip tone="green">Email verified</Chip> : <Chip tone="slate">Email not verified</Chip>}</span>} onClose={onClose}>
      {failed ? <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3">Could not load this customer.</p> : !data ? <Spinner /> : (
        <>
          <div className="flex flex-wrap gap-2 mb-6">
            <a className="btn btn-outline" href={`mailto:${c.email}`}><Mail className="w-3.5 h-3.5" aria-hidden /> Email customer</a>
            <button className={c.isActive ? 'btn btn-danger' : 'btn btn-ok'} disabled={busy} onClick={toggle}>
              {c.isActive ? <><ShieldOff className="w-3.5 h-3.5" aria-hidden /> Deactivate account</> : <><ShieldCheck className="w-3.5 h-3.5" aria-hidden /> Reactivate account</>}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {[['Shipments', data.totals.shipments], ['Paid', data.totals.paid], ['Total paid', money(data.totals.spent, '').trim()]].map(([k, v]) => (
              <div key={String(k)} className="rounded-lg bg-slate-50 p-3"><p className="text-[11px] text-slate-400">{k}</p><p className="text-lg font-bold text-brand-navy">{v}</p></div>
            ))}
          </div>

          <Block title="Account">
            <Row k="Email" v={c.email} /><Row k="Phone" v={c.phone} /><Row k="Company" v={c.company} />
            <Row k="Joined" v={when(c.createdAt)} />
            <Row k="Address" v={c.address ? [c.address.street, c.address.city, c.address.province, c.address.postalCode, c.address.country].filter(Boolean).join(', ') : ''} />
            <Row k="Saved" v={`${c.savedAddresses} addresses, ${c.savedPackages} packages, ${c.savedProducts} products`} />
          </Block>

          <Block title={`Support tickets (${c.tickets.length})`}>
            {c.tickets.length === 0 ? <p className="text-sm text-slate-400 py-2">None.</p> : (
              <ul className="space-y-2 py-1">
                {c.tickets.map((t: any) => (
                  <li key={t._id} className="text-[13px]"><div className="flex items-center gap-2"><Chip tone={TICKET_TONE[t.status] || 'slate'}>{t.status.replace('_', ' ')}</Chip><span className="font-semibold text-slate-800">{t.subject}</span></div><p className="text-xs text-slate-400 mt-0.5">{when(t.createdAt)}{t.orderNumber ? ` · ${t.orderNumber}` : ''}</p></li>
                ))}
              </ul>
            )}
            <Link className="text-[13px] font-semibold text-brand-orange hover:underline" href={p(`/support?tab=tickets&q=${encodeURIComponent(c.email)}`)}>Open in Support</Link>
          </Block>

          <Block title={`Recent shipments (${data.shipments.length})`}>
            {data.shipments.length === 0 ? <p className="text-sm text-slate-400 py-2">No shipments yet.</p> : (
              <ul className="divide-y divide-slate-100">
                {data.shipments.map((s: any) => (
                  <li key={s._id} className="py-2 flex items-center gap-3 text-[13px]">
                    <Link className="font-mono text-xs font-semibold text-brand-navy hover:underline" href={p(`/shipments?q=${encodeURIComponent(s.shipmentNumber)}`)}>{s.shipmentNumber}</Link>
                    <span className="flex-1 text-slate-500 truncate">{s.selectedRate?.carrierName} · {s.shipper?.country}→{s.recipient?.country}</span>
                    <span className="font-semibold">{money(s.payment?.amount, s.payment?.currency)}</span>
                    <StatusBadge status={s.status} />
                  </li>
                ))}
              </ul>
            )}
          </Block>
        </>
      )}
    </SideDrawer>
  );
}
