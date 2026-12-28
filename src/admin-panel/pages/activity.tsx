'use client';
import { useEffect, useState } from 'react';
import { ScrollText } from 'lucide-react';
import { adminApi, when } from '@/admin-panel/lib/api';
import { Chip, Empty, PageHeader, Pager, Spinner } from '@/admin-panel/components/ui';

const ACTIONS: [RegExp, string][] = [
  [/\/refund$/, 'Refunded a shipment'], [/\/retry-label$/, 'Retried a label'], [/\/release-label$/, 'Sent a guest label'],
  [/\/status$/, 'Changed a status'], [/\/price$/, 'Changed a price'], [/\/cancel$/, 'Cancelled a shipment'],
  [/\/stripe-key$/, 'Changed the Stripe key'],
];
const describe = (e: any) => {
  if (e.status === 401 || e.status === 403) return 'Refused';
  for (const [re, text] of ACTIONS) if (re.test(e.path)) return text;
  return `${e.method} ${e.path.replace(/^\/api/, '')}`;
};

export default function Activity() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [pg, setPg] = useState<any>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setRows(null);
    adminApi.audit({ page, limit: 50 }).then(r => { setRows(r.data.entries); setPg(r.data.pagination); }).catch(() => setRows([]));
  }, [page]);

  return (
    <>
      <PageHeader title="Activity log" sub="Every change made by an admin, and every refused attempt. Cannot be edited here." />
      <div className="card overflow-hidden">
        {!rows ? <Spinner /> : rows.length === 0 ? <Empty icon={ScrollText} title="Nothing recorded yet" text="Changes will appear here as they happen." /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['When', 'Who', 'What', 'Shipment', 'Result', 'From'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(e => (
                  <tr key={e._id}>
                    <td className="td text-xs text-slate-400 whitespace-nowrap">{when(e.createdAt)}</td>
                    <td className="td">{e.admin ? <><p className="font-semibold text-slate-800">{e.admin.name}</p><p className="text-xs text-slate-400">{e.admin.email}</p></> : <span className="text-slate-400">Not signed in</span>}</td>
                    <td className="td font-medium">{describe(e)}</td>
                    <td className="td font-mono text-xs">{e.targetId ? e.targetId.slice(-8) : '—'}</td>
                    <td className="td">{e.status < 300 ? <Chip tone="green">Done</Chip> : e.status === 401 || e.status === 403 ? <Chip tone="red">Refused</Chip> : <Chip tone="amber">Failed ({e.status})</Chip>}</td>
                    <td className="td text-xs text-slate-400 whitespace-nowrap">{e.ip || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pg && rows && <Pager page={pg.page} pages={pg.pages} total={pg.total} onPage={setPage} />}
      </div>
    </>
  );
}
