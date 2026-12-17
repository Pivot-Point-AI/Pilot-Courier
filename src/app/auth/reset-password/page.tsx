'use client';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { AuthHeading, AuthLoading, AuthShell, MatchHint, PasswordInput, PasswordMeter, SubmitButton, authButton, authLink, usePasswordToggle } from '../_ui';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const toggle = usePasswordToggle();
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.'); return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters.'); return;
    }
    setIsLoading(true);
    try {
      await authApi.resetPassword(token, form.password);
      setDone(true);
      toast.success('Password reset successfully!');
      setTimeout(() => router.push('/auth/login'), 2000);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'This reset link is invalid or has expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell headline={<>Choose a new<br />password.</>} lead="Make it strong: at least 8 characters.">
      {!token ? (
        <>
          <AuthHeading title="Invalid Link">This password reset link is missing or invalid. Please request a new one.</AuthHeading>
          <Link href="/auth/forgot-password" className={authButton}>Request New Link</Link>
        </>
      ) : done ? (
        <div role="status">
          <CheckCircle2 className="w-10 h-10 mb-5 text-emerald-700" strokeWidth={1.6} aria-hidden />
          <AuthHeading title="Password Reset">Your password has been updated. Redirecting you to sign in...</AuthHeading>
        </div>
      ) : (
        <>
          <AuthHeading title="Set a new password">Your new password must be different from your previous one.</AuthHeading>
          <form onSubmit={handleSubmit} className="space-y-5">
            <PasswordInput label="New password" hint={form.password ? undefined : 'At least 8 characters'} autoComplete="new-password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required {...toggle} />
            <PasswordMeter value={form.password} />
            <PasswordInput label="Confirm new password" autoComplete="new-password" shown={toggle.shown} value={form.confirmPassword} onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))} required />
            <MatchHint password={form.password} confirm={form.confirmPassword} />
            <SubmitButton busy={isLoading} busyText="Resetting...">Reset Password</SubmitButton>
          </form>
          <p className="mt-6 pt-6 border-t border-slate-200"><Link href="/auth/login" className={authLink}>Back to Sign In</Link></p>
        </>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
