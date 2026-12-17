'use client';
import { useState, useEffect } from 'react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const inp = 'w-full border border-gray-300 rounded px-2.5 py-1.5 text-sm text-gray-800 focus:outline-none focus:border-[#00529B] bg-white';
const lbl = 'block text-xs text-gray-500 mb-0.5';

// Types and statuses are netParcel's. Older tickets are mapped onto these by the server.
const TICKET_TYPES = ['Billing', 'Tech Support', 'Others'];
const TICKET_STATUSES = ['Initiated', 'In Progress', 'Closed'];
const STATUS_COLOR: Record<string, string> = {
  Initiated: 'bg-yellow-100 text-yellow-700', 'In Progress': 'bg-blue-100 text-blue-700', Closed: 'bg-gray-100 text-gray-500',
};
const MAX_COMMENT = 400;

const EMPTY_FILTERS = { dateFrom: '', dateTo: '', ticketNum: '', orderNum: '', type: 'All', status: 'All' };
const emptyForm = (email: string) => ({ subject: '', contactEmail: email, type: '', orderNumber: '', message: '' });

const fmt = (d: string) => new Date(d).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });

export default function TicketsPage() {
  const user = useAuthStore(s => s.user);
  const [tickets, setTickets] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [viewing, setViewing] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm(''));
  const [sf, setSf] = useState({ ...EMPTY_FILTERS });
  const [filterError, setFilterError] = useState('');

  const runSearch = async (filters = sf) => {
    if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
      setFilterError('From Date must not be after To Date.'); return;
    }
    setFilterError('');
    setLoading(true);
    try {
      const { data } = await authApi.getTickets({
        dateFrom: filters.dateFrom || undefined, dateTo: filters.dateTo || undefined,
        ticketNumber: filters.ticketNum.trim() || undefined, orderNumber: filters.orderNum.trim() || undefined,
        type: filters.type !== 'All' ? filters.type : undefined, status: filters.status !== 'All' ? filters.status : undefined,
        tzOffset: new Date().getTimezoneOffset(),
      });
      setTickets(data.tickets || []);
      setSearched(true);
    } catch { toast.error('Could not load your tickets.'); }
    finally { setLoading(false); }
  };

  const handleReset = () => { setSf({ ...EMPTY_FILTERS }); setTickets([]); setSearched(false); setFilterError(''); };

  const openNew = () => { setForm(emptyForm(user?.email || '')); setShowModal(true); };

  // The account email arrives after sign-in data loads: fill it into a form that is still untouched.
  useEffect(() => { if (user?.email) setForm(p => (p.contactEmail ? p : { ...p, contactEmail: user.email })); }, [user?.email]);

  const handleSave = async () => {
    if (!form.subject.trim() || !form.message.trim()) { toast.error('Subject and comments are required.'); return; }
    if (!form.type) { toast.error('Please choose a ticket type.'); return; }
    setSaving(true);
    try {
      const { data } = await authApi.createTicket({ ...form, subject: form.subject.trim(), message: form.message.trim() });
      toast.success(`${data.ticket?.ticketNumber ? `Ticket ${data.ticket.ticketNumber}` : 'Ticket'} submitted. Our team will respond shortly.`);
      setShowModal(false);
      setForm(emptyForm(user?.email || ''));
      if (searched) await runSearch();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to submit ticket.'); }
    finally { setSaving(false); }
  };

  const f = (field: string, value: string) => setForm(p => ({ ...p, [field]: value }));
  const sfSet = (field: string, value: string) => setSf(p => ({ ...p, [field]: value }));

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Search Ticket</h2>
      </div>

      {/* Search filters */}
      <div className="px-6 py-5 border-b border-gray-100">
        {filterError && <p role="alert" className="mb-3 text-sm text-red-600">{filterError}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><label htmlFor="tk-from" className={lbl}>From Date</label><input id="tk-from" type="date" value={sf.dateFrom} onChange={e => sfSet('dateFrom', e.target.value)} className={inp} /></div>
          <div><label htmlFor="tk-to" className={lbl}>To Date</label><input id="tk-to" type="date" value={sf.dateTo} onChange={e => sfSet('dateTo', e.target.value)} className={inp} /></div>
          <div><label htmlFor="tk-num" className={lbl}>Ticket #</label><input id="tk-num" type="text" inputMode="numeric" value={sf.ticketNum} onChange={e => sfSet('ticketNum', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') runSearch(); }} className={inp} /></div>
          <div><label htmlFor="tk-order" className={lbl}>Order #</label><input id="tk-order" type="text" value={sf.orderNum} onChange={e => sfSet('orderNum', e.target.value)} onKeyDown={e => { if (e.key === 'Enter') runSearch(); }} className={inp} /></div>
          <div><label htmlFor="tk-type" className={lbl}>Type</label>
            <select id="tk-type" value={sf.type} onChange={e => sfSet('type', e.target.value)} className={inp}>
              <option value="All">All</option>
              {TICKET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div><label htmlFor="tk-status" className={lbl}>Status</label>
            <select id="tk-status" value={sf.status} onChange={e => sfSet('status', e.target.value)} className={inp}>
              <option value="All">All</option>
              {TICKET_STATUSES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={() => runSearch()} disabled={loading} className="px-5 py-1.5 text-xs font-semibold border border-gray-300 rounded text-gray-600 hover:border-[#00529B] hover:text-[#00529B] transition-all flex-1 sm:flex-initial disabled:opacity-60">Search</button>
          <button onClick={handleReset} className="px-4 py-1.5 text-xs border border-gray-300 rounded text-gray-500 hover:border-gray-400 flex-1 sm:flex-initial">Reset</button>
          <button onClick={openNew} className="px-4 py-1.5 text-xs font-semibold border border-[#00529B] rounded text-[#00529B] hover:bg-[#00529B] hover:text-white transition-all flex-1 sm:flex-initial">New Ticket</button>
        </div>
      </div>

      {/* Results: nothing is listed until Search is pressed, like netParcel. */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-[#00529B]" /></div>
      ) : !searched ? null : tickets.length === 0 ? (
        <div className="px-6 py-8 text-center"><p className="text-gray-400 text-sm">No tickets found.</p></div>
      ) : (
        <>
          <div className="md:hidden p-3 space-y-3 bg-gray-50">
            {tickets.map((t: any) => (
              <div key={t._id} className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-4 pt-4">
                  <div className="w-10 h-10 rounded-xl bg-[#00529B] text-white flex items-center justify-center font-bold text-[10px] flex-shrink-0 shadow-sm">#{t.ticketNumber}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{t.subject}</p>
                    <p className="text-[11px] text-gray-400">{fmt(t.createdAt)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${STATUS_COLOR[t.statusLabel] || 'bg-gray-100 text-gray-500'}`}>{t.statusLabel}</span>
                </div>
                <div className="px-4 pt-3 pb-4 space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl px-3 py-2.5">
                    <div><p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Type</p><p className="text-gray-700 font-medium">{t.type}</p></div>
                    <div className="text-right"><p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Order #</p><p className="text-gray-700 font-medium">{t.orderNumber || '—'}</p></div>
                  </div>
                </div>
                <div className="border-t border-gray-100 bg-gray-50/60">
                  <button onClick={() => setViewing(t)} className="w-full flex items-center justify-center gap-1 py-3 text-[11px] font-semibold text-[#00529B] hover:bg-white transition-colors">View</button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-100">{['Ticket #', 'Subject', 'Type', 'Order #', 'Status', 'Date', ''].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400">{h}</th>
              ))}</tr></thead>
              <tbody className="divide-y divide-gray-50">
                {tickets.map((t: any) => (
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-mono text-xs text-[#00529B]">{t.ticketNumber}</td>
                    <td className="px-5 py-3 font-medium text-gray-800 text-sm">{t.subject}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{t.type}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{t.orderNumber || '—'}</td>
                    <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded font-medium ${STATUS_COLOR[t.statusLabel] || 'bg-gray-100 text-gray-500'}`}>{t.statusLabel}</span></td>
                    <td className="px-5 py-3 text-xs text-gray-400">{fmt(t.createdAt)}</td>
                    <td className="px-5 py-3"><button onClick={() => setViewing(t)} className="text-xs text-[#00529B] hover:underline">View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* View Ticket */}
      {viewing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Ticket ${viewing.ticketNumber}`}>
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Ticket # {viewing.ticketNumber}</h3>
              <button onClick={() => setViewing(null)} aria-label="Close"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <dl className="p-5 space-y-3 text-sm">
              {([
                ['Subject', viewing.subject],
                ['Status', viewing.statusLabel],
                ['Type', viewing.type],
                ['Order #', viewing.orderNumber || '—'],
                ['Email', viewing.contactEmail || '—'],
                ['Opened', fmt(viewing.createdAt)],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[96px_1fr] gap-3"><dt className="text-xs text-gray-500 pt-0.5">{k}</dt><dd className="text-gray-800 break-words">{v}</dd></div>
              ))}
              <div className="grid grid-cols-[96px_1fr] gap-3"><dt className="text-xs text-gray-500 pt-0.5">Comments</dt><dd className="text-gray-800 whitespace-pre-wrap break-words">{viewing.message}</dd></div>
              {viewing.adminNote && (
                <div className="grid grid-cols-[96px_1fr] gap-3"><dt className="text-xs text-gray-500 pt-0.5">Our reply</dt><dd className="text-gray-800 whitespace-pre-wrap break-words">{viewing.adminNote}</dd></div>
              )}
            </dl>
            <div className="px-5 py-4 border-t border-gray-100">
              <button onClick={() => setViewing(null)} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 hover:border-gray-400">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* New Ticket */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Open New Ticket">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-800">Open New Ticket</h3>
              <button onClick={() => setShowModal(false)} aria-label="Close"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div><label htmlFor="nt-subject" className={lbl}>Subject <span className="text-red-500">*</span></label><input id="nt-subject" className={inp} value={form.subject} maxLength={150} onChange={e => f('subject', e.target.value)} placeholder="Brief description of your issue" /></div>
              <div><label htmlFor="nt-email" className={lbl}>Email</label><input id="nt-email" type="email" className={inp} value={form.contactEmail} maxLength={254} onChange={e => f('contactEmail', e.target.value)} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label htmlFor="nt-type" className={lbl}>Type <span className="text-red-500">*</span></label>
                  <select id="nt-type" className={inp} value={form.type} onChange={e => f('type', e.target.value)}>
                    <option value="">Select type</option>
                    {TICKET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div><label htmlFor="nt-order" className={lbl}>Order #</label><input id="nt-order" className={inp} value={form.orderNumber} maxLength={40} onChange={e => f('orderNumber', e.target.value)} placeholder="PC-..." /></div>
              </div>
              <div><label htmlFor="nt-comments" className={lbl}>Comments <span className="text-red-500">*</span></label>
                <textarea id="nt-comments" className={`${inp} h-28 resize-none`} value={form.message} maxLength={MAX_COMMENT} onChange={e => f('message', e.target.value)} placeholder="Describe your issue in detail..." />
                <p className="text-right text-xs text-gray-400 mt-0.5">{MAX_COMMENT - form.message.length} characters left</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 px-5 py-4 border-t border-gray-100">
              <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center justify-center gap-2 disabled:opacity-60 flex-1 sm:flex-initial">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Save
              </button>
              <button onClick={() => setForm(emptyForm(user?.email || ''))} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Reset</button>
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 flex-1 sm:flex-initial">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
