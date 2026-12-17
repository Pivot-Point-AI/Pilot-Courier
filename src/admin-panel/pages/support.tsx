'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, LifeBuoy, Mail, Paperclip, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { saveBlob, attachmentFilename, formatBytes } from '@/lib/save-blob';
import { adminApi, apiMessage, when } from '@/admin-panel/lib/api';
import { useAttention } from '@/admin-panel/lib/attention';
import { p } from '@/admin-panel/lib/paths';
import { Chip, Empty, PageHeader, Pager, Spinner, Tabs } from '@/admin-panel/components/ui';
import SideDrawer, { Block, Row } from '@/admin-panel/components/SideDrawer';

type Tab = 'tickets' | 'messages';
const TICKET_TONE: Record<string, string> = { open: 'amber', in_progress: 'blue', closed: 'slate' };
const TICKET_LABEL: Record<string, string> = { open: 'Open', in_progress: 'In progress', closed: 'Closed' };

function Filters({ items, value, onChange, counts }: { items: { id: string; label: string }[]; value: string; onChange: (v: string) => void; counts?: Record<string, number> }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter">
      {items.map(c => (
        <button key={c.id} aria-pressed={value === c.id} onClick={() => onChange(c.id)}
          className={`h-8 px-3 rounded-full text-xs font-semibold border transition-colors ${value === c.id ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>
          {c.label}{counts && counts[c.id] !== undefined ? ` (${counts[c.id]})` : ''}
        </button>
      ))}
    </div>
  );
}

function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden /><input className="input pl-9" aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)} /></div>;
}

// ── Tickets ───────────────────────────────────────────────────────────────────
function TicketDrawer({ row, onClose, onSaved }: { row: any; onClose: () => void; onSaved: () => void }) {
  const t = row.ticket;
  const [status, setStatus] = useState<string>(t.status);
  const [note, setNote] = useState<string>(t.adminNote || '');
  const [busy, setBusy] = useState(false);
  const dirty = status !== t.status || note.trim() !== (t.adminNote || '');
  const save = async () => {
    setBusy(true);
    try { await adminApi.updateTicket(row.userId, t._id, { status, adminNote: note }); toast.success('Ticket updated.'); onSaved(); onClose(); }
    catch (err) { toast.error(apiMessage(err, 'Could not update the ticket.')); setBusy(false); }
  };
  const mail = `mailto:${row.email}?subject=${encodeURIComponent('Re: ' + t.subject)}`;
  return (
    <SideDrawer title={t.subject} subtitle={<Chip tone={TICKET_TONE[t.status] || 'slate'}>{TICKET_LABEL[t.status] || t.status}</Chip>} onClose={onClose}>
      <div className="flex flex-wrap gap-2 mb-6">
        <a className="btn btn-outline" href={mail}><Mail className="w-3.5 h-3.5" aria-hidden /> Reply by email</a>
      </div>
      <Block title="Customer"><Row k="Name" v={row.customer} /><Row k="Email" v={row.email} /><Row k="Type" v={t.type} /><Row k="Order" v={t.orderNumber} /><Row k="Sent" v={when(t.createdAt)} />{t.handledAt && <Row k="Last handled" v={when(t.handledAt)} />}</Block>
      <Block title="Message"><p className="text-sm text-slate-700 whitespace-pre-wrap py-1.5">{t.message}</p></Block>
      {(t.attachments || []).length > 0 && (
        <Block title="Documents">
          <ul className="py-1.5 space-y-1.5">
            {t.attachments.map((a: any) => (
              <li key={a._id}>
                <button type="button" className="text-sm text-brand-navy hover:underline inline-flex items-center gap-1.5 text-left break-all"
                  onClick={async () => { try { const { data } = await adminApi.downloadTicketAttachment(a._id); saveBlob(data, attachmentFilename(a)); } catch { toast.error('Could not download the document.'); } }}>
                  <Paperclip className="w-3.5 h-3.5 flex-shrink-0" aria-hidden /> {attachmentFilename(a)} <span className="text-xs text-slate-400">({formatBytes(a.size)})</span>
                </button>
              </li>
            ))}
          </ul>
        </Block>
      )}
      <Block title="Your response">
        <label className="block text-[13px] font-medium text-slate-700 mb-3">Status
          <select className="input mt-1" value={status} onChange={e => setStatus(e.target.value)}>{Object.entries(TICKET_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </label>
        <label className="block text-[13px] font-medium text-slate-700">Staff note (not shown to the customer)
          <textarea className="input !h-24 py-2 mt-1" maxLength={1000} value={note} onChange={e => setNote(e.target.value)} placeholder="What was done, who was contacted…" />
        </label>
        <button className="btn btn-primary mt-4" disabled={busy || !dirty} onClick={save}>Save</button>
      </Block>
    </SideDrawer>
  );
}

function Tickets({ initialQ }: { initialQ: string }) {
  const att = useAttention();
  const [status, setStatus] = useState('open');
  const [q, setQ] = useState(initialQ);
  const [search, setSearch] = useState(initialQ);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState<any>(null);
  useEffect(() => { const t = setTimeout(() => { setSearch(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const load = useCallback(async () => {
    setData(null);
    try { setData((await adminApi.tickets({ page, limit: 20, status: status || undefined, search: search || undefined })).data); }
    catch { setData({ tickets: [], counts: {}, pagination: null, failed: true }); }
  }, [page, status, search]);
  useEffect(() => { load(); }, [load]);
  const saved = () => { load(); att.refresh(); };
  const counts = data?.counts ? { ...data.counts, '': (data.counts.open || 0) + (data.counts.in_progress || 0) + (data.counts.closed || 0) } : undefined;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <SearchBox value={q} onChange={setQ} label="Subject, order, name or email" />
        <Filters items={[{ id: 'open', label: 'Open' }, { id: 'in_progress', label: 'In progress' }, { id: 'closed', label: 'Closed' }, { id: '', label: 'All' }]} value={status} onChange={v => { setStatus(v); setPage(1); }} counts={counts} />
      </div>
      <div className="card overflow-hidden">
        {!data ? <Spinner /> : data.failed ? <Empty icon={LifeBuoy} title="Could not load tickets" text="Check your connection and try again." /> : data.tickets.length === 0 ? <Empty icon={CheckCircle2} title="No tickets here" text="Nothing matches this view." /> : (
          <div className="overflow-x-auto"><table className="w-full">
            <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['Subject', 'Customer', 'Type', 'Order', 'Status', 'Sent'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.tickets.map((r: any) => (
                <tr key={r.ticket._id} className="row-link" tabIndex={0} onClick={() => setOpen(r)} onKeyDown={e => { if (e.key === 'Enter') setOpen(r); }}>
                  <td className="td font-semibold text-slate-800 max-w-xs truncate">{r.ticket.subject}</td>
                  <td className="td"><p>{r.customer}</p><p className="text-xs text-slate-400">{r.email}</p></td>
                  <td className="td capitalize">{r.ticket.type}</td>
                  <td className="td font-mono text-xs">{r.ticket.orderNumber || '—'}</td>
                  <td className="td"><Chip tone={TICKET_TONE[r.ticket.status] || 'slate'}>{TICKET_LABEL[r.ticket.status] || r.ticket.status}</Chip></td>
                  <td className="td text-xs text-slate-400 whitespace-nowrap">{when(r.ticket.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        {data?.pagination && <Pager page={data.pagination.page} pages={data.pagination.pages} total={data.pagination.total} onPage={setPage} />}
      </div>
      {open && <TicketDrawer row={open} onClose={() => setOpen(null)} onSaved={saved} />}
    </>
  );
}

// ── Contact form messages ─────────────────────────────────────────────────────
function MessageDrawer({ m, onClose, onSaved }: { m: any; onClose: () => void; onSaved: () => void }) {
  const [note, setNote] = useState<string>(m.note || '');
  const [busy, setBusy] = useState(false);
  const save = async (status?: 'new' | 'handled') => {
    setBusy(true);
    try { await adminApi.updateMessage(m._id, { ...(status ? { status } : {}), note }); toast.success(status === 'handled' ? 'Marked as handled.' : status === 'new' ? 'Moved back to new.' : 'Note saved.'); onSaved(); onClose(); }
    catch (err) { toast.error(apiMessage(err, 'Could not update the message.')); setBusy(false); }
  };
  return (
    <SideDrawer title={m.subject} subtitle={<span className="flex items-center gap-2">{m.status === 'new' ? <Chip tone="amber">New</Chip> : <Chip tone="green">Handled</Chip>}{m.emailSent === false && <Chip tone="red">Support e-mail failed</Chip>}</span>} onClose={onClose}>
      <div className="flex flex-wrap gap-2 mb-6">
        <a className="btn btn-outline" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`}><Mail className="w-3.5 h-3.5" aria-hidden /> Reply by email</a>
        {m.status === 'new' ? <button className="btn btn-ok" disabled={busy} onClick={() => save('handled')}>Mark as handled</button> : <button className="btn btn-outline" disabled={busy} onClick={() => save('new')}>Move back to new</button>}
      </div>
      <Block title="From"><Row k="Name" v={m.name} /><Row k="Email" v={m.email} /><Row k="Received" v={when(m.createdAt)} />{m.handledAt && <Row k="Handled" v={when(m.handledAt)} />}</Block>
      <Block title="Message"><p className="text-sm text-slate-700 whitespace-pre-wrap py-1.5">{m.message}</p></Block>
      <Block title="Staff note">
        <textarea className="input !h-24 py-2" maxLength={1000} aria-label="Staff note" value={note} onChange={e => setNote(e.target.value)} placeholder="What was done, who was contacted…" />
        <button className="btn btn-outline mt-3" disabled={busy || note.trim() === (m.note || '')} onClick={() => save()}>Save note</button>
      </Block>
    </SideDrawer>
  );
}

function Messages() {
  const att = useAttention();
  const [status, setStatus] = useState('new');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState<any>(null);
  useEffect(() => { const t = setTimeout(() => { setSearch(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const load = useCallback(async () => {
    setData(null);
    try { setData((await adminApi.messages({ page, limit: 20, status: status || undefined, search: search || undefined })).data); }
    catch { setData({ messages: [], pagination: null, failed: true }); }
  }, [page, status, search]);
  useEffect(() => { load(); }, [load]);
  const saved = () => { load(); att.refresh(); };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <SearchBox value={q} onChange={setQ} label="Name, email, subject or text" />
        <Filters items={[{ id: 'new', label: 'New' }, { id: 'handled', label: 'Handled' }, { id: '', label: 'All' }]} value={status} onChange={v => { setStatus(v); setPage(1); }} counts={data ? { new: data.newCount } : undefined} />
      </div>
      <div className="card overflow-hidden">
        {!data ? <Spinner /> : data.failed ? <Empty icon={Mail} title="Could not load messages" text="Check your connection and try again." /> : data.messages.length === 0 ? <Empty icon={CheckCircle2} title="No messages here" text="Messages sent from the website Contact form appear here." /> : (
          <div className="overflow-x-auto"><table className="w-full">
            <thead><tr className="border-b border-[color:var(--line)] bg-slate-50/70">{['Subject', 'From', 'Message', 'Status', 'Received'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.messages.map((m: any) => (
                <tr key={m._id} className="row-link" tabIndex={0} onClick={() => setOpen(m)} onKeyDown={e => { if (e.key === 'Enter') setOpen(m); }}>
                  <td className={`td max-w-[14rem] truncate ${m.status === 'new' ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>{m.subject}</td>
                  <td className="td"><p>{m.name}</p><p className="text-xs text-slate-400">{m.email}</p></td>
                  <td className="td text-slate-500 max-w-xs truncate">{m.message}</td>
                  <td className="td">{m.status === 'new' ? <Chip tone="amber">New</Chip> : <Chip tone="green">Handled</Chip>}</td>
                  <td className="td text-xs text-slate-400 whitespace-nowrap">{when(m.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        {data?.pagination && <Pager page={data.pagination.page} pages={data.pagination.pages} total={data.pagination.total} onPage={setPage} />}
      </div>
      {open && <MessageDrawer m={open} onClose={() => setOpen(null)} onSaved={saved} />}
    </>
  );
}

function SupportInner() {
  const router = useRouter();
  const params = useSearchParams();
  const att = useAttention();
  const tab: Tab = params.get('tab') === 'messages' ? 'messages' : 'tickets';
  return (
    <>
      <PageHeader title="Support" sub="Customer tickets and messages from the website Contact form." />
      <Tabs<Tab> tabs={[{ id: 'tickets', label: 'Tickets', count: att.tickets }, { id: 'messages', label: 'Contact messages', count: att.messages }]} value={tab} onChange={t => router.replace(p(`/support?tab=${t}`))} />
      {tab === 'tickets' ? <Tickets initialQ={params.get('q') || ''} /> : <Messages />}
    </>
  );
}

export default function Support() {
  return <Suspense fallback={<Spinner />}><SupportInner /></Suspense>;
}
