'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthHeading, AuthInput, AuthLoading, AuthShell, PasswordInput, SubmitButton, authLink, usePasswordToggle } from '../_ui';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const toggle = usePasswordToggle();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      const requested = searchParams.get('next') || sessionStorage.getItem('pc_redirect_after_login');
      sessionStorage.removeItem('pc_redirect_after_login');
      // A page the person was heading to always wins. Otherwise use the "default page after login" they saved in
      // System Settings; anyone who never saved it keeps the old behaviour (the home page).
      // Staff accounts go straight to the admin panel instead of the home page.
      const signedInUser = useAuthStore.getState().user;
      const saved = signedInUser?.settings;
      const afterLogin = signedInUser?.role === 'admin'
        ? '/admin'
        : saved?.configured ? (saved.defaultPage === 'booking' ? '/booking' : '/quote') : '/';
      router.push(requested ? safeRedirectPath(requested, afterLogin) : afterLogin);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  const next = searchParams.get('next');

  return (
    <AuthShell headline={<>Ship Smarter.<br />Pay Less.</>} lead="Compare real-time rates from UPS, FedEx, DHL, and Purolator, all in one place."
      aside={(
        <ul className="mt-7 grid xl:grid-cols-2 gap-x-6 gap-y-3">
          {[
            'Access exclusive negotiated carrier rates',
            'Generate shipping labels instantly',
            'Track all shipments from one dashboard',
            'Save addresses for faster booking',
          ].map(item => (
            <li key={item} className="flex items-start gap-2.5 text-[15px] text-white"><Check className="w-5 h-5 text-orange-400 flex-shrink-0" strokeWidth={2.5} aria-hidden /> {item}</li>
          ))}
        </ul>
      )}>
      <AuthHeading title="Welcome back">{next === '/booking' ? undefined : 'Sign in to your account to continue.'}</AuthHeading>
      {next === '/booking' && (
        <p className="-mt-3 mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">Please sign in to complete your booking.</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthInput label="Email address" type="email" autoComplete="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="you@example.com" required />
        <div className="relative">
          <PasswordInput label="Password" autoComplete="current-password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required {...toggle} />
          <Link href="/auth/forgot-password" className={`absolute right-0 top-0 text-sm ${authLink}`}>Forgot password?</Link>
        </div>
        <SubmitButton busy={isLoading} busyText="Signing in...">Sign In</SubmitButton>
      </form>

      <p className="mt-6 pt-6 border-t border-slate-200 text-slate-600">
        Don&apos;t have an account?{' '}
        <Link href={`/auth/register${next ? `?next=${encodeURIComponent(safeRedirectPath(next))}` : ''}`} className={authLink}>Create one free</Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <LoginForm />
    </Suspense>
  );
}
