'use client';
import { useState, useEffect, useRef } from 'react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { saveBlob, attachmentFilename, formatBytes } from '@/lib/save-blob';
import { LifeBuoy, Paperclip, Plus, SearchX } from 'lucide-react';
import toast from 'react-hot-toast';
import { fileInput as fileInputCls } from '../_saved-items/ui';
import { Alert, Button, EmptyState, Field, inp, link, LoadingRows, MobileFilters, Modal, PageHeader, Panel, Pill, RowCard, RowCards, Select, Table, Td, Tr } from '../_ui/kit';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const FILE_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];

const readBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = () => reject(r.error);
  r.readAsDataURL(file);
});

// Types and statuses are netParcel's. Older tickets are mapped onto these by the server.
const TICKET_TYPES = ['Billing', 'Tech Support', 'Others'];
const TICKET_STATUSES = ['Initiated', 'In Progress', 'Closed'];
const STATUS_TONE: Record<string, 'amber' | 'blue' | 'gray'> = { Initiated: 'amber', 'In Progress': 'blue', Closed: 'gray' };
const MAX_COMMENT = 400;

const EMPTY_FILTERS = { dateFrom: '', dateTo: '', ticketNum: '', orderNum: '', type: 'All', status: 'All' };
const emptyForm = (email: string) => ({ subject: '', contactEmail: email, type: '', orderNumber: '', message: '' });

const fmt = (d: string) => new Date(d).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });

export default function TicketsPage() {
  const user = useAuthStore(s => s.user);
  const [tickets, setTickets] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ subject?: string; type?: string; message?: string }>({});
  const [showModal, setShowModal] = useState(false);
  const [viewing, setViewing] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm(''));
  const [sf, setSf] = useState({ ...EMPTY_FILTERS });
  const [filterError, setFilterError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const resetForm = () => { setErrors({}); setForm(emptyForm(user?.email || '')); setFile(null); setFileName(''); if (fileInput.current) fileInput.current.value = ''; };

  const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (f && f.size > MAX_FILE_BYTES) { toast.error('The file is larger than 2 MB.'); e.target.value = ''; return; }
    if (f && !FILE_TYPES.includes(f.type) && !/\.(pdf|png|jpe?g)$/i.test(f.name)) { toast.error('Only PDF, PNG or JPG files are accepted.'); e.target.value = ''; return; }
    setFile(f);
  };

  const download = async (a: any) => {
    try {
      const { data } = await authApi.downloadTicketAttachment(a._id);
      saveBlob(data, attachmentFilename(a));
    } catch { toast.error('Could not download the document.'); }
  };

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
      setLoadFailed(false);
    } catch { toast.error('Could not load your tickets.'); if (!searched) setLoadFailed(true); }
    finally { setLoading(false); }
  };

  const handleReset = () => { setSf({ ...EMPTY_FILTERS }); setFilterError(''); runSearch({ ...EMPTY_FILTERS }); };

  // List the customer's tickets as soon as the page opens, so a ticket just submitted is there to see.
  useEffect(() => { if (user) runSearch({ ...EMPTY_FILTERS }); }, [!!user]); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => { resetForm(); setShowModal(true); };

  // The account email arrives after sign-in data loads: fill it into a form that is still untouched.
  useEffect(() => { if (user?.email) setForm(p => (p.contactEmail ? p : { ...p, contactEmail: user.email })); }, [user?.email]);

  const handleSave = async () => {
    const problems = {
      ...(!form.subject.trim() ? { subject: 'Enter a short subject.' } : {}),
      ...(!form.type ? { type: 'Choose what this is about.' } : {}),
      ...(!form.message.trim() ? { message: 'Tell us what happened.' } : {}),
    };
    setErrors(problems);
    if (Object.keys(problems).length) return;
    setSaving(true);
    try {
      const { data } = await authApi.createTicket({ ...form, subject: form.subject.trim(), message: form.message.trim() });
      const label = data.ticket?.ticketNumber ? `Ticket ${data.ticket.ticketNumber}` : 'Ticket';
      let attachFailed = '';
      if (file && data.ticket?._id) {
        try {
          await authApi.uploadTicketAttachment(data.ticket._id, { originalName: file.name, fileName: fileName.trim(), data: await readBase64(file) });
        } catch (err: any) { attachFailed = err?.response?.data?.message || 'the document could not be uploaded'; }
      }
      if (attachFailed) toast.error(`${label} was submitted, but the document was not attached: ${attachFailed}`, { duration: 7000 });
      else toast.success(`${label} submitted. Our team will respond shortly.`);
      setShowModal(false);
      resetForm();
      await runSearch();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to submit ticket.'); }
    finally { setSaving(false); }
  };

  const f = (field: string, value: string) => { setForm(p => ({ ...p, [field]: value })); setErrors(p => ({ ...p, [field]: undefined })); };
  const status = (t: any) => <Pill tone={STATUS_TONE[t.statusLabel]}>{t.statusLabel}</Pill>;
  const sfSet = (field: string, value: string) => setSf(p => ({ ...p, [field]: value }));

  return (
    <>
      <PageHeader title="Support tickets" description="Ask us about a shipment, a bill or the website, and follow our replies here.">
        <Button variant="primary" icon={Plus} onClick={openNew}>New ticket</Button>
      </PageHeader>

      <Panel>
        <MobileFilters count={(Object.keys(EMPTY_FILTERS) as (keyof typeof EMPTY_FILTERS)[]).filter(k => sf[k] !== EMPTY_FILTERS[k]).length}>
        <form onSubmit={e => { e.preventDefault(); runSearch(); }} className="px-5 sm:px-6 py-5 border-b border-slate-200">
          {filterError && <Alert className="mb-4">{filterError}</Alert>}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(6,minmax(0,1fr))_auto] items-end gap-4">
            <Field label="From date">{a => <input type="date" value={sf.dateFrom} onChange={e => sfSet('dateFrom', e.target.value)} className={inp} {...a} />}</Field>
            <Field label="To date">{a => <input type="date" value={sf.dateTo} onChange={e => sfSet('dateTo', e.target.value)} className={inp} {...a} />}</Field>
            <Field label="Ticket #">{a => <input inputMode="numeric" value={sf.ticketNum} onChange={e => sfSet('ticketNum', e.target.value)} className={inp} {...a} />}</Field>
            <Field label="Order #">{a => <input value={sf.orderNum} onChange={e => sfSet('orderNum', e.target.value)} className={inp} {...a} />}</Field>
            <Field label="Type">
              {a => <Select value={sf.type} onChange={e => sfSet('type', e.target.value)} {...a}><option value="All">All</option>{TICKET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</Select>}
            </Field>
            <Field label="Status">
              {a => <Select value={sf.status} onChange={e => sfSet('status', e.target.value)} {...a}><option value="All">All</option>{TICKET_STATUSES.map(t => <option key={t} value={t}>{t}</option>)}</Select>}
            </Field>
            <div className="flex gap-2 [&>*]:flex-1 min-[420px]:col-span-2 md:col-span-3 lg:col-span-1">
              <Button type="submit" busy={loading}>Search</Button>
              <Button variant="ghost" onClick={handleReset}>Reset</Button>
            </div>
          </div>
        </form>
        </MobileFilters>

        {loadFailed && !searched ? (
          <EmptyState icon={LifeBuoy} title="Could not load your tickets" action={<Button onClick={() => runSearch()}>Try again</Button>}>Please check your connection and try again.</EmptyState>
        ) : !searched ? <LoadingRows rows={4} /> : tickets.length === 0 && JSON.stringify(sf) === JSON.stringify(EMPTY_FILTERS) ? (
          <EmptyState icon={LifeBuoy} title="No tickets yet">When you open a ticket with New ticket, it shows here with our replies.</EmptyState>
        ) : tickets.length === 0 ? (
          <EmptyState icon={SearchX} title="No tickets found">Try a wider date range, or a different type or status.</EmptyState>
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <RowCards>
              {tickets.map((t: any) => (
                <RowCard key={t._id} onOpen={() => setViewing(t)} title={t.subject} subtitle={`Ticket ${t.ticketNumber}, ${fmt(t.createdAt)}`} badge={status(t)} facts={[['Type', t.type], ['Order #', t.orderNumber]]}
                  actions={<Button onClick={() => setViewing(t)}>View ticket</Button>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table columns={['Ticket #', 'Subject', 'Type', 'Order #', 'Opened', 'Status']}>
                {tickets.map((t: any) => (
                  <Tr key={t._id} onOpen={() => setViewing(t)}>
                    <Td nowrap className="tabular-nums">{t.ticketNumber}</Td>
                    <Td><button type="button" onClick={() => setViewing(t)} className={`text-left ${link}`}>{t.subject}</button></Td>
                    <Td nowrap>{t.type}</Td>
                    <Td nowrap>{t.orderNumber || '—'}</Td>
                    <Td nowrap>{fmt(t.createdAt)}</Td>
                    <Td>{status(t)}</Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </div>
        )}
      </Panel>

      {viewing && (
        <Modal title={viewing.subject} description={`Ticket ${viewing.ticketNumber}, opened ${fmt(viewing.createdAt)}`} onClose={() => setViewing(null)} footer={<Button onClick={() => setViewing(null)}>Close</Button>}>
          <dl className="grid grid-cols-2 gap-x-5 gap-y-4 text-sm">
            {([
              ['Status', status(viewing)],
              ['Type', viewing.type],
              ['Order #', viewing.orderNumber || '—'],
              ['Email', viewing.contactEmail || '—'],
            ] as [string, React.ReactNode][]).map(([k, v]) => (
              <div key={k} className="min-w-0"><dt className="text-slate-600">{k}</dt><dd className="mt-0.5 text-slate-900 break-words">{v}</dd></div>
            ))}
          </dl>
          <h3 className="mt-6 pt-5 border-t border-slate-200 text-sm font-semibold text-slate-900">Your message</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">{viewing.message}</p>
          {(viewing.attachments || []).map((a: any) => (
            <button key={a._id} type="button" onClick={() => download(a)} className={`mt-3 flex items-center gap-2 text-sm text-left break-all ${link}`}>
              <Paperclip className="w-4 h-4 flex-shrink-0" aria-hidden /> {attachmentFilename(a)} <span className="font-normal text-slate-600 whitespace-nowrap">({formatBytes(a.size)})</span>
            </button>
          ))}
          {viewing.adminNote && (
            <div className="mt-5 rounded-lg bg-sky-50 px-4 py-3.5">
              <h3 className="text-sm font-semibold text-sky-950">Our reply</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-sky-950 whitespace-pre-wrap break-words">{viewing.adminNote}</p>
            </div>
          )}
        </Modal>
      )}

      {showModal && (
        <Modal title="New ticket" busy={saving} onClose={() => setShowModal(false)} onSubmit={handleSave} footer={<>
          <Button variant="ghost" className="sm:mr-auto" onClick={resetForm} disabled={saving}>Clear form</Button>
          <Button onClick={() => setShowModal(false)} disabled={saving}>Cancel</Button>
          <Button type="submit" variant="primary" busy={saving}>Submit ticket</Button>
        </>}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <Field label="Subject" required error={errors.subject} className="sm:col-span-2">{a => <input className={inp} value={form.subject} maxLength={150} onChange={e => f('subject', e.target.value)} {...a} />}</Field>
            <Field label="Type" required error={errors.type}>
              {a => <Select value={form.type} onChange={e => f('type', e.target.value)} {...a}><option value="">Select type</option>{TICKET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</Select>}
            </Field>
            <Field label="Order #" hint="If it's about one shipment">{a => <input className={inp} value={form.orderNumber} maxLength={40} onChange={e => f('orderNumber', e.target.value)} placeholder="PC-..." {...a} />}</Field>
            <Field label="What happened?" required error={errors.message} hint={`${MAX_COMMENT - form.message.length} characters left`} className="sm:col-span-2">
              {a => <textarea className={`${inp} !h-32 py-2.5 resize-none`} value={form.message} maxLength={MAX_COMMENT} onChange={e => f('message', e.target.value)} {...a} />}
            </Field>
            <Field label="Reply to" className="sm:col-span-2">{a => <input type="email" className={inp} value={form.contactEmail} maxLength={254} onChange={e => f('contactEmail', e.target.value)} {...a} />}</Field>
            <Field label="Attach a document" hint="PDF, PNG or JPG, up to 2 MB" className="sm:col-span-2">
              {a => <input ref={fileInput} type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={pickFile} className={fileInputCls} {...a} />}
            </Field>
            {file && (
              <Field label="Document name" hint="Optional" className="sm:col-span-2">{a => <input className={inp} value={fileName} maxLength={80} onChange={e => setFileName(e.target.value)} placeholder={file.name.replace(/\.[^.]+$/, '')} {...a} />}</Field>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
