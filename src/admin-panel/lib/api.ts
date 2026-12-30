import { api } from '@/lib/api';

// The panel runs inside the customer site, so it shares that site's axios instance and sign-in (token pc_token).
export const apiMessage = (err: any, fallback: string): string => err?.response?.data?.message || fallback;

export interface AdminUser { id: string; firstName: string; lastName: string; email: string; role: string; totpEnabled?: boolean }

export const adminApi = {
  dashboard: () => api.get('/admin/dashboard'),
  shipments: (params?: Record<string, any>) => api.get('/admin/shipments', { params }),
  unclaimed: () => api.get('/admin/shipments/unclaimed'),
  users: (params?: Record<string, any>) => api.get('/admin/users', { params }),
  stripeKeyAccess: () => api.get('/admin/stripe-key/access'),
  saveStripeKey: (key: string) => api.post('/admin/stripe-key', { key }),
  newsletter: () => api.get('/admin/newsletter'),
  inboxCounts: () => api.get('/admin/inbox-counts'),
  customer: (id: string) => api.get(`/admin/users/${id}`),
  setCustomerActive: (id: string, isActive: boolean) => api.patch(`/admin/users/${id}/active`, { isActive }),
  tickets: (params?: Record<string, any>) => api.get('/admin/tickets', { params }),
  updateTicket: (userId: string, ticketId: string, body: { status?: string; adminNote?: string }) => api.patch(`/admin/tickets/${userId}/${ticketId}`, body),
  downloadTicketAttachment: (id: string) => api.get(`/admin/tickets/attachments/${id}`, { responseType: 'blob' }),
  messages: (params?: Record<string, any>) => api.get('/admin/messages', { params }),
  updateMessage: (id: string, body: { status?: string; note?: string }) => api.patch(`/admin/messages/${id}`, body),
  adjustmentList: (params?: Record<string, any>) => api.get('/admin/adjustments', { params }),
  audit: (params?: Record<string, any>) => api.get('/admin/audit', { params }),
  updateStatus: (id: string, status: string, note?: string) => api.patch(`/admin/shipments/${id}/status`, { status, note }),
  cancel: (id: string, reason: string) => api.post(`/shipments/${id}/cancel`, { reason }),
  adjustments: (id: string) => api.get(`/admin/shipments/${id}/adjustments`),
  chargeAdjustment: (id: string, body: any) => api.post(`/admin/shipments/${id}/charge-adjustment`, body),
  approveCustoms: (id: string, codes: string[]) => api.post(`/admin/shipments/${id}/approve-customs`, { codes }),
  retryLabel: (id: string, confirmNotBooked = false) => api.post(`/admin/shipments/${id}/retry-label`, confirmNotBooked ? { confirmNotBooked: true } : {}),
  releaseLabel: (id: string) => api.post(`/admin/shipments/${id}/release-label`),
  refund: (id: string, amount?: number) => api.post(`/admin/shipments/${id}/refund`, amount === undefined ? {} : { amount }),
};

export const STATUSES = [
  'quote', 'pending_payment', 'paid', 'label_pending', 'label_generated', 'pickup_scheduled',
  'in_transit', 'out_for_delivery', 'delivered', 'cancelled', 'refunded',
];
export const CANCELLABLE = ['pending_payment', 'paid', 'label_pending', 'label_generated', 'pickup_scheduled'];

export const money = (n: number | undefined | null, cur = 'CAD') => `$${Number(n || 0).toFixed(2)} ${cur}`;
export const when = (d?: string | Date) => (d ? new Date(d).toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const label = (s?: string) => (s || '').replace(/_/g, ' ');

export const shortDate = (d?: string | Date) => (d ? new Date(d).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }) : '—');
export const customerName = (s: any) => (s.userId ? `${s.userId.firstName} ${s.userId.lastName}` : 'Guest');
export const customerEmail = (s: any) => s.userId?.email || s.guestEmail || '—';
