'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/lib/store';

// Mounted once for the whole site. It restores the signed-in user from the saved token when any page loads
// (so a reload of /admin or /booking keeps the profile), and reacts when the server stops accepting the login.
export default function AuthBootstrap() {
  const router = useRouter();

  useEffect(() => {
    let token: string | null = null;
    try { token = localStorage.getItem('pc_token'); } catch { /* storage blocked */ }
    if (token) void useAuthStore.getState().fetchMe();
    else useAuthStore.setState({ authReady: true });
  }, []);

  useEffect(() => {
    const expired = () => {
      const state = useAuthStore.getState();
      const wasSignedIn = state.isAuthenticated;
      state.handleUnauthorized();
      if (!wasSignedIn) return;
      toast.error('Your sign-in has expired. Please sign in again.', { id: 'session-expired' });
      const path = window.location.pathname;
      if (/^\/(account|admin)(\/|$)/.test(path)) router.replace(`/auth/login?next=${encodeURIComponent(path)}`);
    };
    // Signing out in another tab signs this one out too.
    const otherTab = (e: StorageEvent) => { if (e.key === 'pc_token' && !e.newValue) expired(); };
    window.addEventListener('pc:unauthorized', expired);
    window.addEventListener('storage', otherTab);
    return () => { window.removeEventListener('pc:unauthorized', expired); window.removeEventListener('storage', otherTab); };
  }, [router]);

  return null;
}
