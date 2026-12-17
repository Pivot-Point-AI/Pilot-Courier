// Where the panel lives. This copy serves it under /admin on the customer site, signed in with the normal site login.
export const BASE: string = '/admin';
export const LOGIN_PATH = '/auth/login?next=/admin';
/** Pages that only exist in the standalone admin app (authenticator and password change need its own sign-in). */
export const HAS_SECURITY_PAGE = false;
export const p = (path: string): string => (BASE ? (path === '/' ? BASE : BASE + path) : path);
/** The path without the panel's own prefix, for matching menu items. */
export const stripBase = (path: string): string => (BASE && path.startsWith(BASE) ? path.slice(BASE.length) || '/' : path);
