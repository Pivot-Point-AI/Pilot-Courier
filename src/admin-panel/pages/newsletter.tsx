'use client';
import { useEffect, useMemo, useState } from 'react';
import { Download, Mail, Search } from 'lucide-react';
import { adminApi, when } from '@/admin-panel/lib/api';
import { Empty, PageHeader, Spinner, downloadCsv } from '@/admin-panel/components/ui';

export default function Newsletter() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [q, setQ] = useState('');
  useEffect(() => { adminApi.newsletter().then(r => setRows(r.data.subscribers)).catch(() => setRows([])); }, []);
  const shown = useMemo(() => (rows || []).filter(r => !q.trim() || String(r.email).toLowerCase().includes(q.trim().toLowerCase())), [rows, q]);

  return (
    <>
      <PageHeader title="Newsletter" sub={rows ? `${rows.length} ${rows.length === 1 ? 'person has' : 'people have'} signed up from the website footer.` : undefined}>
        <button className="btn btn-outline" disabled={!rows?.length} onClick={() => downloadCsv('newsletter-subscribers.csv', [['Email', 'Source', 'Signed up'], ...(rows || []).map(r => [r.email, r.source, r.createdAt])])}><Download className="w-3.5 h-3.5" aria-hidden /> Export all (CSV)</button>
      </PageHeader>
      <div className="relative w-full sm:w-80 mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden /><input className="input pl-9" aria-label="Search sign-ups" placeholder="Search email" value={q} onChange={e => setQ(e.target.value)} /></div>
      <div className="card overflow-hidden">
        {!rows ? <Spinner /> : shown.length === 0 ? <Empty icon={Mail} title={rows.length ? 'No match' : 'No sign-ups yet'} text={rows.length ? 'Try a different search.' : 'New footer sign-ups will appear here.'} /> : (
          <table className="w-full">
            <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['Email', 'Source', 'Signed up'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">{shown.map((r, i) => <tr key={i}><td className="td">{r.email}</td><td className="td capitalize">{r.source || '—'}</td><td className="td text-xs text-slate-400">{when(r.createdAt)}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
