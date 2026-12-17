'use client';
import { useEffect, useState } from 'react';
import { Download, Search, Users } from 'lucide-react';
import { adminApi, when } from '@/admin-panel/lib/api';
import { Chip, Empty, PageHeader, Pager, Spinner, downloadCsv } from '@/admin-panel/components/ui';
import CustomerDrawer from '@/admin-panel/components/CustomerDrawer';

export default function Customers() {
  const [rows, setRows] = useState<any[]>([]);
  const [pg, setPg] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => { const t = setTimeout(() => { setSearch(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  useEffect(() => {
    setLoading(true);
    adminApi.users({ page, limit: 20, search: search || undefined })
      .then(r => { setRows(r.data.users); setPg(r.data.pagination); })
      .catch(() => { setRows([]); setPg(null); }).finally(() => setLoading(false));
  }, [page, search, version]);

  return (
    <>
      <PageHeader title="Customers" sub="Registered accounts, newest first. Click a customer for their shipments and tickets.">
        <button className="btn btn-outline" disabled={!rows.length} onClick={() => downloadCsv(`customers-page-${page}.csv`, [['Name', 'Email', 'Phone', 'Company', 'Verified', 'Active', 'Joined'], ...rows.map(u => [`${u.firstName} ${u.lastName}`, u.email, u.phone, u.company, u.emailVerified ? 'yes' : 'no', u.isActive === false ? 'no' : 'yes', u.createdAt])])}><Download className="w-3.5 h-3.5" aria-hidden /> Export page</button>
      </PageHeader>
      <div className="relative w-full sm:w-80 mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden /><input className="input pl-9" aria-label="Search customers" placeholder="Name or email" value={q} onChange={e => setQ(e.target.value)} /></div>
      <div className="card overflow-hidden">
        {loading ? <Spinner /> : rows.length === 0 ? <Empty icon={Users} title="No customers found" text="Try a different search." /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['Name', 'Email', 'Phone', 'Company', 'Email verified', 'Account', 'Joined'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(u => (
                  <tr key={u._id} className="row-link" tabIndex={0} onClick={() => setOpenId(u._id)} onKeyDown={e => { if (e.key === 'Enter') setOpenId(u._id); }}>
                    <td className="td font-semibold text-slate-800 whitespace-nowrap">{u.firstName} {u.lastName}</td>
                    <td className="td">{u.email}</td>
                    <td className="td whitespace-nowrap">{u.phone || '—'}</td>
                    <td className="td">{u.company || '—'}</td>
                    <td className="td">{u.emailVerified ? <Chip tone="green">Verified</Chip> : <Chip tone="slate">Not yet</Chip>}</td>
                    <td className="td">{u.isActive === false ? <Chip tone="red">Deactivated</Chip> : <Chip tone="green">Active</Chip>}</td>
                    <td className="td text-xs text-slate-400 whitespace-nowrap">{when(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pg && !loading && <Pager page={pg.page} pages={pg.pages} total={pg.total} onPage={setPage} />}
      </div>
      {openId && <CustomerDrawer id={openId} onClose={() => setOpenId(null)} onChanged={() => setVersion(v => v + 1)} />}
    </>
  );
}
