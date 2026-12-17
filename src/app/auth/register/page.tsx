'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { safeRedirectPath } from '@/lib/safe-redirect';
import toast from 'react-hot-toast';
import { AuthHeading, AuthInput, AuthLoading, AuthShell, MatchHint, PasswordInput, PasswordMeter, SubmitButton, authLink, looksLikeEmailAddress, usePasswordToggle } from '../_ui';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '',
  });
  const toggle = usePasswordToggle();
  const [agreed, setAgreed] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.'); return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters.'); return;
    }
    if (!agreed) {
      toast.error('Please accept the Terms of Service.'); return;
    }
    try {
      await register({ firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, password: form.password });
      toast.success('Account created! Welcome to Pilot Courier.');
      const next = safeRedirectPath(searchParams.get('next') || sessionStorage.getItem('pc_redirect_after_login'));
      sessionStorage.removeItem('pc_redirect_after_login');
      router.push(next);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  const next = searchParams.get('next');

  return (
    <AuthShell home={false} headline="Join thousands of smart shippers." lead="Create your free account and start saving on shipping today. No commitments, no hidden fees.">
      <AuthHeading title="Create your account">Free forever. No credit card required.</AuthHeading>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-4 gap-y-5">
          <AuthInput label="First name" name="firstName" autoComplete="given-name" value={form.firstName} onChange={handleChange} required />
          <AuthInput label="Last name" name="lastName" autoComplete="family-name" value={form.lastName} onChange={handleChange} required />
        </div>
        <AuthInput label="Email address" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required valid={looksLikeEmailAddress(form.email)} />
        <AuthInput label="Phone number" type="tel" name="phone" autoComplete="tel" value={form.phone} onChange={handleChange} placeholder="+1 416 555 0100" required />
        <PasswordInput label="Password" hint={form.password ? undefined : 'At least 8 characters'} name="password" autoComplete="new-password" value={form.password} onChange={handleChange} required minLength={8} {...toggle} />
        <PasswordMeter value={form.password} />
        <PasswordInput label="Confirm password" name="confirmPassword" autoComplete="new-password" shown={toggle.shown} value={form.confirmPassword} onChange={handleChange} required />
        <MatchHint password={form.password} confirm={form.confirmPassword} />

        <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-px w-[18px] h-[18px] flex-shrink-0 accent-[#00529B]" />
          <span>I agree to the <Link href="/terms" className={authLink}>Terms of Service</Link> and <Link href="/privacy" className={authLink}>Privacy Policy</Link>.</span>
        </label>

        <SubmitButton busy={isLoading} busyText="Creating account...">Create Account</SubmitButton>
      </form>

      <p className="mt-6 pt-6 border-t border-slate-200 text-slate-600">
        Already have an account?{' '}
        <Link href={`/auth/login${next ? `?next=${encodeURIComponent(safeRedirectPath(next))}` : ''}`} className={authLink}>Sign in</Link>
      </p>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <RegisterForm />
    </Suspense>
  );
}
