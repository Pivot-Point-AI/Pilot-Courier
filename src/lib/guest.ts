import { configApi } from './api';

// Guest checkout on the website side. The server decides who may book as a guest; this file only decides what
// to show and keeps the one booking secret the guest needs between page loads.
//
// The booking token is kept in sessionStorage: it survives a refresh, is not shared with other tabs, and is gone
// when the tab closes. After that, the recovery link in the receipt email is the way back.

export type GuestMode = 'off' | 'testers' | 'on';

const SESSION_KEY = 'pc_guest_session';
const PREVIEW_KEY = 'pc_guest_preview';
const RECOVERY_KEY = 'pc_guest_recovery';

export interface GuestContact { name: string; email: string; phone: string }
export interface GuestSession {
  shipmentId: string;
  shipmentNumber: string;
  token: string;
  amount: number;
  currency: string;
  paid: boolean;
  paymentMethod?: 'stripe' | 'paypal';
  trackingNumber?: string;
  contact: GuestContact;
}

const store = (): Storage | null => {
  try { return typeof window === 'undefined' ? null : window.sessionStorage; } catch { return null; }
};

export function readGuestSession(): GuestSession | null {
  try {
    const raw = store()?.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as GuestSession;
    return value && typeof value.shipmentId === 'string' && typeof value.token === 'string' ? value : null;
  } catch { return null; }
}
export function writeGuestSession(session: GuestSession): void {
  try { store()?.setItem(SESSION_KEY, JSON.stringify(session)); } catch { /* private mode: the email link still works */ }
}
export function clearGuestSession(): void {
  try { store()?.removeItem(SESSION_KEY); } catch { /* nothing to clear */ }
}

/** The recovery-link token, kept for this tab only after it is removed from the address bar. */
export function readRecovery(shipmentId: string): string | null {
  try {
    const value = JSON.parse(store()?.getItem(RECOVERY_KEY) || 'null');
    return value && value.shipmentId === shipmentId && typeof value.token === 'string' ? value.token : null;
  } catch { return null; }
}
export function writeRecovery(shipmentId: string, token: string): void {
  try { store()?.setItem(RECOVERY_KEY, JSON.stringify({ shipmentId, token })); } catch { /* ignore */ }
}
export function clearRecovery(): void {
  try { store()?.removeItem(RECOVERY_KEY); } catch { /* ignore */ }
}

let modeRequest: Promise<GuestMode> | null = null;
/** What the server currently allows. Any failure counts as "off", so the sign-in flow is the safe fallback. */
export function fetchGuestMode(): Promise<GuestMode> {
  if (!modeRequest) {
    modeRequest = configApi.getPublic()
      .then(({ data }) => (data.guestCheckout === 'on' || data.guestCheckout === 'testers' ? data.guestCheckout : 'off') as GuestMode)
      .catch(() => 'off' as GuestMode);
  }
  return modeRequest;
}

/**
 * Should this visitor see the guest flow?
 *   on       everyone
 *   testers  only a browser opened through a /booking?guest=1 link (the server still checks the email)
 *   off      nobody
 * A guest who already holds a booking secret always gets back to it, whatever the mode.
 */
export async function guestFlowAvailable(): Promise<boolean> {
  if (readGuestSession()) return true;
  const mode = await fetchGuestMode();
  if (mode === 'on') return true;
  if (mode !== 'testers' || typeof window === 'undefined') return false;
  try {
    if (new URLSearchParams(window.location.search).get('guest') === '1') store()?.setItem(PREVIEW_KEY, '1');
    return store()?.getItem(PREVIEW_KEY) === '1';
  } catch { return false; }
}

export const looksLikeEmail = (value: string): boolean => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value.trim());

/** Splits "Ada Lovelace King" into a first and last name for the sign-up form. */
export function splitName(full: string): { firstName: string; lastName: string } {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] || '', lastName: parts.slice(1).join(' ') };
}
