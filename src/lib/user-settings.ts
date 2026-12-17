'use client';
import { useMemo } from 'react';
import { useAuthStore } from './store';

// System Settings (the netParcel Settings page). Mirrors backend/src/utils/user-settings.ts.
export interface UserSettings {
  language: 'en' | 'fr';
  showSteps: boolean;
  defaultPage: 'quote' | 'booking';
  notifyRecipient: boolean;
  unit: 'metric' | 'imperial';
  labelSize: '4x6' | 'letter';
  shopifyDutiesTaxes: boolean;
  addressValidation: boolean;
  showRetailPrices: boolean;
  skipPayment: boolean;
}

export type UserSettingsState = UserSettings & { configured: boolean };

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  showSteps: true,
  defaultPage: 'quote',
  notifyRecipient: true,
  unit: 'metric',
  labelSize: '4x6',
  shopifyDutiesTaxes: false,
  addressValidation: true,
  showRetailPrices: false,
  skipPayment: false,
};

/**
 * The settings the app should act on, or null until the person has saved the Settings page.
 * Anyone who never saved it gets exactly the behaviour the site had before this page existed.
 */
export function useAppliedSettings(): UserSettings | null {
  const s = useAuthStore(st => st.user?.settings);
  return s && s.configured ? s : null;
}

/** Values for the Settings page form: what was saved, else the defaults. */
export function useSettingsForForm(): UserSettings {
  const s = useAuthStore(st => st.user?.settings);
  // Memoised: the Settings page re-syncs its form whenever this value changes, so it must stay the same object between renders.
  return useMemo(() => {
    if (!s) return DEFAULT_SETTINGS;
    const { configured: _configured, ...values } = s; // `configured` is server-side bookkeeping, never sent back
    return { ...DEFAULT_SETTINGS, ...values };
  }, [s]);
}
