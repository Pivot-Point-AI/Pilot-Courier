'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { ArrowRight, Quote, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmDeleteModal } from '../_saved-items/ui';
import { Button, EmptyState, IconButton, LoadingRows, PageHeader, Pager, Panel, Pill, RowCard, RowCards, Table, Td, Tr, btn } from '../_ui/kit';

interface SavedQuote {
  _id: string;
  type: 'quick' | 'detailed';
  formData: any;
  rates: any[];
  expiresAt: string;
  createdAt: string;
}

const daysLeft = (expiresAt: string) => {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
};

const PER_PAGE = 10;

export default function SavedQuotesPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);

  const load = async (p = page) => {
    setLoading(true);
    try {
      const { data } = await authApi.getSavedQuotes({ page: p, limit: PER_PAGE });
      setQuotes(data.quotes || []);
      setPagination(data.pagination || null);
    } catch { toast.error('Could not load your saved quotes.'); } finally { setLoading(false); }
  };
  useEffect(() => { load(page); }, [page]);

  const handleDelete = async () => {
    if (!confirmId) return;
    setDeleting(true);
    try {
      await authApi.deleteSavedQuote(confirmId);
      setConfirmId(null);
      toast.success('Quote deleted.');
      await load(page);
    } catch { toast.error('Could not delete the quote.'); } finally { setDeleting(false); }
  };

  const handleResume = (q: SavedQuote) => {
    sessionStorage.setItem('pc_quote_form', JSON.stringify(q.formData));
    // Saved prices can be days old. Resume only the shipment details, never the old prices:
    // the customer gets a fresh quote from the quote or booking form.
    sessionStorage.removeItem('pc_rates');
    sessionStorage.removeItem('pc_rates_at');
    sessionStorage.removeItem('pc_selected_rate');
    router.push(q.type === 'detailed' ? '/booking' : '/quote');
  };

  const route = (q: SavedQuote) => `${q.formData?.originPostal || '—'} → ${q.formData?.destinationPostal || '—'}`;
  const kind = (q: SavedQuote) => (q.type === 'detailed' ? <Pill tone="blue">Rates &amp; Ship</Pill> : <Pill tone="orange">Quick Quote</Pill>);
  const weight = (q: SavedQuote) => [q.formData?.weight, q.formData?.weightUnit].filter(Boolean).join(' ') || '—';
  const saved = (q: SavedQuote) => new Date(q.createdAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
  const expires = (q: SavedQuote) => {
    const d = daysLeft(q.expiresAt);
    return <span className={d <= 3 ? 'font-medium text-amber-900' : ''}>{d === 0 ? 'Today' : `In ${d} ${d === 1 ? 'day' : 'days'}`}</span>;
  };

  return (
    <>
      <PageHeader title="Saved quotes" description="Pick up where you left off. Resuming a quote keeps your shipment details and gets you fresh prices.">
        <Link href="/quote" className={btn('primary')}>New quote</Link>
      </PageHeader>

      <Panel>
        {loading && quotes.length === 0 ? <LoadingRows /> : quotes.length === 0 ? (
          <EmptyState icon={Quote} title="No saved quotes yet">
            Quotes from Quick Quote are kept for 15 days, and from Rates &amp; Ship for 2 months.
          </EmptyState>
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <RowCards>
              {quotes.map(q => (
                <RowCard key={q._id} title={route(q)} subtitle={`Saved ${saved(q)}`} badge={kind(q)}
                  facts={[['Weight', weight(q)], ['Rates found', q.rates?.length || 0], ['Expires', expires(q)]]}
                  actions={<>
                    <Button variant="primary" icon={ArrowRight} onClick={() => handleResume(q)}>Resume</Button>
                    <Button icon={Trash2} onClick={() => setConfirmId(q._id)}>Delete</Button>
                  </>} />
              ))}
            </RowCards>
            <div className="hidden md:block">
              <Table columns={['Route', 'Type', 'Weight', { label: 'Rates found', right: true }, 'Saved on', 'Expires', { label: 'Actions', hidden: true }]}>
                {quotes.map(q => (
                  <Tr key={q._id}>
                    <Td strong nowrap>{route(q)}</Td>
                    <Td>{kind(q)}</Td>
                    <Td nowrap>{weight(q)}</Td>
                    <Td right>{q.rates?.length || 0}</Td>
                    <Td nowrap>{saved(q)}</Td>
                    <Td nowrap>{expires(q)}</Td>
                    <Td right nowrap>
                      <span className="inline-flex items-center gap-1.5">
                        <Button className="!h-9" onClick={() => handleResume(q)}>Resume <ArrowRight className="w-4 h-4" aria-hidden /></Button>
                        <IconButton label={`Delete quote ${route(q)}`} icon={Trash2} danger onClick={() => setConfirmId(q._id)} />
                      </span>
                    </Td>
                  </Tr>
                ))}
              </Table>
            </div>
          </div>
        )}

        {pagination && pagination.pages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-slate-200">
            <p className="text-sm text-slate-600 tabular-nums">{(page - 1) * PER_PAGE + 1} to {Math.min(page * PER_PAGE, pagination.total)} of {pagination.total} quotes</p>
            <Pager numbered page={page} pages={pagination.pages} busy={loading} onPage={setPage} />
          </div>
        )}
      </Panel>

      {confirmId && (
        <ConfirmDeleteModal title="Delete quote" message="Delete this saved quote? This can't be undone."
          busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirmId(null)} />
      )}
    </>
  );
}
