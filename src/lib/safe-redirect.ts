// Post-login redirect targets come from `?next=` and sessionStorage, both attacker-controllable
// (a phishing link like /auth/login?next=https://evil.example or ?next=javascript:...).
// Only same-site paths are allowed; everything else falls back to the home page.
export function safeRedirectPath(target: string | null | undefined, fallback = '/'): string {
  if (!target || typeof target !== 'string') return fallback;
  const value = target.trim();
  // Must be a single-slash absolute path. "//host" and "/\host" are protocol-relative in browsers.
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  // Control characters / backslashes can be normalised by browsers into a different host.
  if (/[\u0000-\u001f\\]/.test(value)) return fallback;
  // Never bounce between the auth pages themselves.
  if (/^\/auth\/(login|register)(\/|\?|#|$)/.test(value)) return fallback;
  return value;
}
