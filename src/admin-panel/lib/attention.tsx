'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi } from './api';
import { useAuth } from './auth';

interface Counts { labels: number; refunds: number; guests: number; tickets: number; messages: number; adjustments: number; loaded: boolean }
interface Ctx extends Counts { total: number; support: number; refresh: () => void }
const Att = createContext<Ctx>({ labels: 0, refunds: 0, guests: 0, tickets: 0, messages: 0, adjustments: 0, loaded: false, total: 0, support: 0, refresh: () => {} });
export const useAttention = () => useContext(Att);

/** A cancelled, paid shipment that nobody has refunded yet. */
export const needsRefund = (s: any) => s.status === 'cancelled' && s.payment?.status === 'completed' && !s.payment?.refundId;

export function AttentionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [c, setC] = useState<Counts>({ labels: 0, refunds: 0, guests: 0, tickets: 0, messages: 0, adjustments: 0, loaded: false });

  const refresh = useCallback(async () => {
    const [l, r, g, i] = await Promise.allSettled([
      adminApi.shipments({ status: 'label_pending', limit: 1 }),
      adminApi.shipments({ status: 'cancelled', limit: 100 }),
      adminApi.unclaimed(),
      adminApi.inboxCounts(),
    ]);
    setC({
      labels: l.status === 'fulfilled' ? l.value.data.pagination?.total ?? 0 : 0,
      refunds: r.status === 'fulfilled' ? (r.value.data.shipments as any[]).filter(needsRefund).length : 0,
      guests: g.status === 'fulfilled' ? g.value.data.count ?? 0 : 0,
      tickets: i.status === 'fulfilled' ? i.value.data.openTickets ?? 0 : 0,
      messages: i.status === 'fulfilled' ? i.value.data.newMessages ?? 0 : 0,
      adjustments: i.status === 'fulfilled' ? i.value.data.failedAdjustments ?? 0 : 0,
      loaded: true,
    });
  }, []);

  useEffect(() => {
    if (!user) return;
    refresh();
    const t = setInterval(refresh, 60000);
    return () => clearInterval(t);
  }, [user, refresh]);

  return <Att.Provider value={{ ...c, total: c.labels + c.refunds, support: c.tickets + c.messages, refresh }}>{children}</Att.Provider>;
}
