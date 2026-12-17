'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import {
  Package, Users, DollarSign, Truck, Search, ChevronDown,
  RefreshCw, Download, Edit2, CheckCircle2, LayoutDashboard,
  TrendingUp, Clock, Loader2, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import ShipmentPanel from './ShipmentPanel';

const STATUS_OPTIONS = [
  'all', 'quote', 'pending_payment', 'paid', 'label_pending', 'label_generated',
  'pickup_scheduled', 'in_transit', 'out_for_delivery', 'delivered',
  'cancelled', 'refunded'
];

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated, authReady } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);
  const [editStatusId, setEditStatusId] = useState<string | null>(null);
  const [tab, setTab] = useState<'shipments' | 'activity'>('shipments');
  const [needsAction, setNeedsAction] = useState(false);
  const [audit, setAudit] = useState<any[]>([]);
  const [auditPage, setAuditPage] = useState(1);
  const [auditPagination, setAuditPagination] = useState<any>(null);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    if (!authReady) return; // the saved login is still being checked
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/auth/login');
    }
  }, [isAuthenticated, user, authReady, router]);

  useEffect(() => {
    if (authReady && isAuthenticated && user?.role === 'admin') loadDashboard();
  }, [authReady, isAuthenticated, user?.role]);

  useEffect(() => {
    if (authReady && isAuthenticated && user?.role === 'admin') loadShipments();
  }, [search, statusFilter, needsAction, page, authReady, isAuthenticated, user?.role]);

  useEffect(() => {
    if (tab === 'activity' && authReady && isAuthenticated && user?.role === 'admin') loadAudit();
  }, [tab, auditPage, authReady, isAuthenticated, user?.role]);

  const loadAudit = async () => {
    setAuditLoading(true);
    try {
      const { data } = await adminApi.getAudit({ page: auditPage, limit: 25 });
      setAudit(data.entries);
      setAuditPagination(data.pagination);
    } catch {
      toast.error('Failed to load the activity log.');
    } finally {
      setAuditLoading(false);
    }
  };

  // Turns a recorded request into plain words. Unknown routes fall back to the method and path.
  const describeAudit = (e: any) => {
    const p = String(e.path || '');
    const rules: [RegExp, string][] = [
      [/\/charge-adjustment/, 'Charged a weight adjustment'], [/\/approve-customs/, 'Confirmed customs codes'],
      [/\/retry-label/, 'Retried the label'], [/\/release-label/, 'Emailed the label to the customer'],
      [/\/refund/, 'Refunded a shipment'], [/\/cancel/, 'Cancelled a shipment'],
      [/\/status/, 'Changed a shipment status'], [/\/price/, 'Overrode a price'],
    ];
    const hit = rules.find(([re]) => re.test(p));
    return hit ? hit[1] : `${e.method} ${p}`;
  };

  const loadDashboard = async () => {
    try {
      const { data } = await adminApi.getDashboard();
      setStats(data.stats);
    } catch {
      toast.error('Failed to load dashboard stats.');
    }
  };

  const loadShipments = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.getShipments({ page, limit: 15, status: statusFilter === 'all' ? undefined : statusFilter, search: search || undefined, needsAction: needsAction ? 1 : undefined });
      setShipments(data.shipments);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await adminApi.updateStatus(id, status);
      toast.success('Status updated.');
      setEditStatusId(null);
      loadShipments();
      loadDashboard();
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const apiMessage = (err: any, fallback: string) => err?.response?.data?.message || fallback;
  const [busyId, setBusyId] = useState<string | null>(null);
  const money = (n: number | undefined, cur = 'CAD') => `$${(n || 0).toFixed(2)} ${cur}`;
  const afterAction = () => { loadShipments(); loadDashboard(); };

  // 1. Cancel a shipment for a customer (the carrier must confirm first; the refund is a separate step).
  const handleCancel = async (s: any) => {
    const reason = window.prompt(`Cancel shipment ${s.shipmentNumber}? The carrier order is cancelled too. Reason (kept in the history):`, 'Cancelled by staff for the customer');
    if (reason === null) return;
    setBusyId(s._id);
    try {
      const { data } = await adminApi.cancelShipment(s._id, reason);
      toast.success(data.refundNeedsReview
        ? 'Cancelled. Check with the carrier, then use the Refund button.'
        : data.refundAmount > 0 ? `Cancelled. Refund due: ${money(data.refundAmount, s.payment?.currency)}. Use the Refund button to pay it.` : 'Cancelled.');
      afterAction();
    } catch (err) { toast.error(apiMessage(err, 'Could not cancel this shipment.')); }
    finally { setBusyId(null); }
  };

  // 2. Try the label again when the customer paid but the label was not made.
  const handleRetryLabel = async (s: any) => {
    let confirmNotBooked = false;
    if (s.labelFailure === 'uncertain') {
      confirmNotBooked = window.confirm('The carrier did not answer the first time, so the order may already exist.\n\nOpen NetParcel and check that there is NO order for this shipment. Click OK only if you have checked and it does not exist.');
      if (!confirmNotBooked) return;
    } else if (!window.confirm(`Try to create the label again for ${s.shipmentNumber}?`)) return;
    setBusyId(s._id);
    try {
      const { data } = await adminApi.retryLabel(s._id, confirmNotBooked);
      toast.success(`Label created. Tracking ${data.trackingNumber || ''}`);
      afterAction();
    } catch (err) { toast.error(apiMessage(err, 'The label could not be created.')); afterAction(); }
    finally { setBusyId(null); }
  };

  // 4. Send a paid guest's label to the email on the booking, by hand.
  const handleReleaseLabel = async (s: any) => {
    if (!window.confirm(`Email the label for ${s.shipmentNumber} to ${s.guestEmail}?`)) return;
    setBusyId(s._id);
    try { await adminApi.releaseLabel(s._id); toast.success('Label emailed to the booking address.'); afterAction(); }
    catch (err) { toast.error(apiMessage(err, 'Could not send the label.')); }
    finally { setBusyId(null); }
  };

  // 3. Refund a cancelled shipment to the customer's original payment method.
  const handleRefund = async (s: any) => {
    const c = s.cancellation || {};
    const cur = s.payment?.currency;
    const hint = c.needsReview
      ? `Cancelled after the booking day. Ask the carrier first.\nIf the carrier gives its cost back: ${money(c.ifCarrierRefunds, cur)}\nIf the carrier keeps its cost (our part only): ${c.ifCarrierKeeps !== undefined ? money(c.ifCarrierKeeps, cur) : 'price minus carrier cost'}`
      : `Amount due by the rule: ${money(c.refundAmount, cur)}`;
    const suggested = c.needsReview ? c.ifCarrierKeeps : c.refundAmount;
    const answer = window.prompt(`Refund shipment ${s.shipmentNumber} (customer paid ${money(s.payment?.amount, cur)}).\n\n${hint}\n\nAmount to refund:`, suggested !== undefined ? String(suggested) : '');
    if (answer === null) return;
    const amount = Number(answer);
    if (!(amount > 0)) { toast.error('Enter an amount above 0.'); return; }
    if (!window.confirm(`Refund ${money(amount, cur)} to the customer's card? This cannot be undone.`)) return;
    setBusyId(s._id);
    try { const { data } = await adminApi.refund(s._id, amount); toast.success(data.message || 'Refunded.'); afterAction(); }
    catch (err) { toast.error(apiMessage(err, 'The refund failed. Nothing was changed.')); }
    finally { setBusyId(null); }
  };

  const CANCELLABLE = ['pending_payment', 'paid', 'label_pending', 'label_generated', 'pickup_scheduled'];

  const statCards = stats ? [
    { label: 'Total Shipments', value: stats.totalShipments, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: "Today's Shipments", value: stats.todayShipments, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Revenue', value: `$${(stats.totalRevenue || 0).toFixed(2)}`, icon: DollarSign, color: 'text-brand-orange', bg: 'bg-orange-50' },
    { label: 'Active Shipments', value: stats.activeShipments, icon: Truck, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Customers', value: stats.totalUsers, icon: Users, color: 'text-cyan-600', bg: 'bg-cyan-50' },
  ] : [];
  const showNeedsAction = () => { setTab('shipments'); setStatusFilter('all'); setSearch(''); setNeedsAction(true); setPage(1); };

  if (!authReady || !isAuthenticated || user?.role !== 'admin') return <div className="p-12 text-center">Checking Admin access…</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Nav */}
      <header className="bg-brand-navy text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="w-5 h-5 text-brand-orange" />
          <span className="font-display font-700 text-lg">Pilot Courier <span className="text-brand-orange">Admin</span></span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/60 text-sm">{user?.firstName} {user?.lastName}</span>
          <a href="/" className="text-xs text-white/40 hover:text-white transition-colors">← View Site</a>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="font-display font-800 text-2xl text-brand-navy">{value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
          {stats && (
            <button onClick={showNeedsAction} className={`card p-5 text-left hover:shadow-md transition-shadow ${stats.needsAction > 0 ? 'ring-2 ring-red-200' : ''}`}>
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center mb-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <p className="font-display font-800 text-2xl text-brand-navy">{stats.needsAction ?? 0}</p>
              <p className="text-xs text-gray-500 mt-0.5">Needs action</p>
            </button>
          )}
          {!stats && <div className="card p-5 col-span-6 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-gray-300" /></div>}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4" role="tablist">
          {([['shipments', 'Shipments'], ['activity', 'Activity log']] as const).map(([key, label]) => (
            <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === key ? 'bg-brand-navy text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{label}</button>
          ))}
        </div>

        {tab === 'activity' && (
          <div className="card overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center gap-3">
              <h2 className="font-display font-700 text-brand-navy text-lg flex-1">Activity log</h2>
              <p className="text-xs text-gray-400 hidden sm:block">Every admin action and refused attempt, newest first</p>
              <button onClick={loadAudit} aria-label="Refresh activity log" className="p-2 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600"><RefreshCw className="w-4 h-4" /></button>
            </div>
            <div className="overflow-x-auto">
              {auditLoading ? <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-brand-orange" /></div> : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      {['When', 'Who', 'What', 'Shipment / target', 'Result', 'IP'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {audit.map((e: any) => (
                      <tr key={e._id}>
                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{new Date(e.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3 text-xs text-gray-700">{e.admin?.email || e.adminEmail || '—'}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-gray-800">{describeAudit(e)}</td>
                        <td className="px-4 py-3 text-xs font-mono text-gray-500 break-all">{e.targetId || '—'}</td>
                        <td className="px-4 py-3 text-xs">
                          <span className={e.status >= 200 && e.status < 300 ? 'text-green-700' : 'text-red-700'}>{e.status >= 200 && e.status < 300 ? 'Done' : `Refused or failed (${e.status})`}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400">{e.ip || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {!auditLoading && audit.length === 0 && <p className="text-center py-12 text-sm text-gray-400">No activity recorded yet.</p>}
            </div>
            {auditPagination && auditPagination.pages > 1 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm">
                <p className="text-gray-400 text-xs">{auditPagination.total} entries</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => setAuditPage(p => Math.max(1, p - 1))} disabled={auditPage === 1} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-gray-50 disabled:opacity-40">Prev</button>
                  <span className="text-xs text-gray-500">Page {auditPage} of {auditPagination.pages}</span>
                  <button onClick={() => setAuditPage(p => Math.min(auditPagination.pages, p + 1))} disabled={auditPage === auditPagination.pages} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-gray-50 disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Shipments Table */}
        {tab === 'shipments' && <div className="card overflow-hidden">
          {/* Table Header */}
          <div className="p-5 border-b border-gray-100 flex flex-wrap items-center gap-3">
            <h2 className="font-display font-700 text-brand-navy text-lg flex-1">Shipments</h2>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search shipments..."
                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange w-56"
              />
            </div>

            <button
              onClick={() => { setNeedsAction(v => !v); setPage(1); }}
              aria-pressed={needsAction}
              className={`px-3 py-2 rounded-lg text-sm font-semibold border ${needsAction ? 'bg-red-600 border-red-600 text-white' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >Needs action{stats ? ` (${stats.needsAction ?? 0})` : ''}</button>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              className="py-2 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange capitalize"
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.replace(/_/g, ' ')}</option>
              ))}
            </select>

            <button onClick={loadShipments} className="p-2 hover:bg-gray-50 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-brand-orange" />
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Shipment #', 'Customer', 'From → To', 'Carrier', 'Amount', 'Status', 'Created', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {shipments.map((s: any) => (
                    <tr key={s._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-brand-navy font-semibold"><button onClick={() => setSelectedShipment(s)} className="underline text-left">{s.shipmentNumber}</button></td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800 text-xs">{s.userId?.firstName || 'Guest'} {s.userId?.lastName || ''}</p>
                        <p className="text-gray-400 text-xs">{s.userId?.email || s.guestEmail || '—'}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        <span>{s.shipper?.city}, {s.shipper?.province}</span>
                        <span className="text-gray-300 mx-1">→</span>
                        <span>{s.recipient?.city}, {s.recipient?.province}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-700">{s.selectedRate?.carrierName}</td>
                      <td className="px-4 py-3 font-semibold text-brand-navy text-xs">${s.payment?.amount?.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        {editStatusId === s._id ? (
                          <select
                            defaultValue={s.status}
                            onChange={e => handleStatusUpdate(s._id, e.target.value)}
                            autoFocus
                            onBlur={() => setEditStatusId(null)}
                            className="text-xs border border-brand-orange rounded px-2 py-1 focus:outline-none"
                          >
                            {STATUS_OPTIONS.filter(s => s !== 'all').map(st => (
                              <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={`status-${s.status}`}>
                            {s.status?.replace(/_/g, ' ')}
                          </span>
                        )}
                        {s.labelFailureMessage && <p className="mt-2 text-xs text-red-700 whitespace-normal max-w-sm">{s.labelFailureMessage}</p>}
                        {s.customsReview?.required && <p className="mt-2 text-xs text-amber-800">Customs review required. Confirm the item codes in the Admin shipment panel before issuing the label.</p>}
                        {s.lastLabelAttemptAt && <p className="mt-1 text-xs text-gray-500">Last label attempt {new Date(s.lastLabelAttemptAt).toLocaleString()} · {s.labelAttempts || 0} attempts</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(s.createdAt).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: '2-digit' })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-[11rem]">
                          <button onClick={() => setSelectedShipment(s)} className="px-2 py-1 text-xs font-semibold rounded border border-gray-300 hover:bg-gray-50">View shipment</button>
                          {s.status === 'label_pending' && s.payment?.status === 'completed' && !s.customsReview?.required && (
                            <button disabled={busyId === s._id} onClick={() => handleRetryLabel(s)} className="px-2 py-1 text-xs font-semibold rounded border border-brand-orange text-brand-orange hover:bg-orange-50 disabled:opacity-40">Retry label</button>
                          )}
                          {s.isGuest && !s.userId && s.payment?.status === 'completed' && s.guestEmail && !['cancelled', 'label_pending'].includes(s.status) && (
                            <button disabled={busyId === s._id} onClick={() => handleReleaseLabel(s)} className="px-2 py-1 text-xs font-semibold rounded border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-40">Send label</button>
                          )}
                          {CANCELLABLE.includes(s.status) && (
                            <button disabled={busyId === s._id} onClick={() => handleCancel(s)} className="px-2 py-1 text-xs font-semibold rounded border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-40">Cancel</button>
                          )}
                          {s.status === 'cancelled' && s.payment?.status === 'completed' && !s.payment?.refundId && (
                            <button disabled={busyId === s._id} onClick={() => handleRefund(s)} className="px-2 py-1 text-xs font-semibold rounded border border-green-600 text-green-700 hover:bg-green-50 disabled:opacity-40">Refund</button>
                          )}
                          {s.status === 'cancelled' && s.payment?.refundId && (
                            <span className="text-xs text-green-700">Refunded{s.payment?.refundedAmount !== undefined ? ` $${Number(s.payment.refundedAmount).toFixed(2)}` : ''}</span>
                          )}
                          <button
                            onClick={() => setEditStatusId(s._id)}
                            className="p-1.5 hover:bg-orange-50 rounded-lg text-gray-400 hover:text-brand-orange transition-colors"
                            title="Edit Status"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {!loading && shipments.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No shipments found.</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm">
              <p className="text-gray-400 text-xs">Showing {shipments.length} of {pagination.total} shipments</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-gray-50 disabled:opacity-40">Prev</button>
                <span className="text-xs text-gray-500">Page {page} of {pagination.pages}</span>
                <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs hover:bg-gray-50 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>}
      </div>
      {selectedShipment && <ShipmentPanel key={selectedShipment._id} shipment={selectedShipment} onClose={() => setSelectedShipment(null)} onChanged={afterAction} />}
    </div>
  );
}
