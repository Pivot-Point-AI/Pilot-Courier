'use client';
import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import type { AdminUser } from './api';

// Adapter over the customer site's sign-in so the panel code is the same as the standalone admin app.
// Only an account with the admin role counts as a panel user; anyone else gets `forbidden`.
export function useAuth() {
  const router = useRouter();
  const { user, authReady, isAuthenticated, logout: storeLogout } = useAuthStore();
  // Memoised: panel effects depend on `user`, so it must keep the same identity between renders.
  const admin = useMemo<AdminUser | null>(
    () => (user && user.role === 'admin' ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role } : null),
    [user],
  );
  const logout = useCallback(() => { storeLogout(); router.replace('/auth/login'); }, [storeLogout, router]);
  return {
    user: admin,
    ready: authReady,
    signedIn: isAuthenticated,
    forbidden: !!user && user.role !== 'admin',
    logout,
  };
}
