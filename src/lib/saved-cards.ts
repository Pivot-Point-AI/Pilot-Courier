'use client';
import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from './store';
import { paymentApi, type SavedCard } from './api';

/**
 * Saved cards for the signed-in user. `enabled` is false (and nothing else is requested) unless the server has the
 * feature switched on, so with the switch off every caller behaves exactly as before.
 */
export function useSavedCards() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [state, setState] = useState<{ enabled: boolean; loaded: boolean; cards: SavedCard[] }>({ enabled: false, loaded: false, cards: [] });

  const reload = useCallback(async () => {
    try {
      const { data: config } = await paymentApi.cardsConfig();
      if (!config?.enabled) { setState({ enabled: false, loaded: true, cards: [] }); return; }
      const { data } = await paymentApi.listCards();
      setState({ enabled: true, loaded: true, cards: Array.isArray(data?.cards) ? data.cards : [] });
    } catch {
      setState({ enabled: false, loaded: true, cards: [] });
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setState({ enabled: false, loaded: false, cards: [] }); return; }
    void reload();
  }, [isAuthenticated, reload]);

  const defaultCard = state.cards.find(c => c.isDefault) || null;
  return { ...state, defaultCard, reload };
}

export const brandName = (brand: string) => (brand ? brand.charAt(0).toUpperCase() + brand.slice(1) : 'Card');
