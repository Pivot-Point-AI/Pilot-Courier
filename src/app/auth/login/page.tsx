'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { safeRedirectPath } from '@/lib/safe-redirect';
import Image from 'next/image';
import { Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);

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

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient flex-col justify-between p-12">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-white rounded-xl p-2 shadow-md">
            <Image src="/images/logo.webp" alt="Pilot Courier" width={56} height={56} className="h-10 w-auto block" />
          </div>
        </Link>

        <div>
          <h2 className="font-display font-800 text-4xl text-white mb-4 leading-tight">
            Ship Smarter.<br />Pay Less.
          </h2>
          <p className="text-white/70 mb-8">Compare real-time rates from UPS, FedEx, DHL, and Purolator — all in one place.</p>

          <div className="space-y-3">
            {[
              'Access exclusive negotiated carrier rates',
              'Generate shipping labels instantly',
              'Track all shipments from one dashboard',
              'Save addresses for faster booking',
            ].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 bg-brand-orange rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-white/80 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/40 text-sm">© {new Date().getFullYear()} Pilot Courier. All rights reserved.</p>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/images/logo.webp" alt="Pilot Courier" width={56} height={56} className="h-12 w-auto" />
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="font-display font-800 text-2xl text-brand-navy mb-1">Welcome back</h1>
            {searchParams.get('next') === '/booking' ? (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                Please sign in to complete your booking.
              </p>
            ) : (
              <p className="text-gray-500 text-sm">Sign in to your account to continue.</p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                className="input-field"
                required
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="input-label">Password</label>
                <Link href="/auth/forgot-password" className="inline-block py-2 -my-2 text-xs font-semibold text-brand-orange hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  className="input-field pr-11"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Don't have an account?{' '}
              <Link href={`/auth/register${searchParams.get('next') ? `?next=${encodeURIComponent(safeRedirectPath(searchParams.get('next')))}` : ''}`} className="inline-block py-2 text-brand-orange font-semibold hover:underline">
                Create one free
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link href="/" className="inline-block py-2 text-xs text-gray-400 hover:text-gray-600">← Back to Home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-orange" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
