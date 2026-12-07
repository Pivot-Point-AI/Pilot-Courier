// Everything this site keeps in the browser about a person or a booking in progress.
// Logging out must not leave it behind for the next person on a shared computer.

const SESSION_KEYS = [
  'pc_quote_form', 'pc_rates', 'pc_rates_at', 'pc_selected_rate', 'pc_booking_rates',
  'pc_guest_session', 'pc_guest_recovery', 'pc_redirect_after_login',
];
// Saved per user in localStorage (see booking/_lib/local-draft.ts).
const LOCAL_PREFIXES = ['pc_booking_draft:', 'pc_pickup_preference:'];

/** The sign-in itself. Used when the server says the login is no longer valid. */
export function clearLogin(): void {
  try { localStorage.removeItem('pc_token'); localStorage.removeItem('pc_user'); } catch { /* storage blocked */ }
}

/** Sign-in plus every booking draft, quote, saved pickup preference and guest booking secret in this browser. */
export function clearBrowserSession(): void {
  clearLogin();
  try { SESSION_KEYS.forEach(key => sessionStorage.removeItem(key)); } catch { /* storage blocked */ }
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && LOCAL_PREFIXES.some(prefix => key.startsWith(prefix))) localStorage.removeItem(key);
    }
  } catch { /* storage blocked */ }
}
