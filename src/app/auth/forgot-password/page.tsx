'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { AuthHeading, AuthInput, AuthShell, SubmitButton, authButton, authLink } from '../_ui';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell headline={<>Forgot your<br />password?</>} lead="No worries. Enter your email and we'll send you a link to reset it.">
      {sent ? (
        <div role="status">
          <MailCheck className="w-10 h-10 mb-5 text-emerald-700" strokeWidth={1.6} aria-hidden />
          <AuthHeading title="Check your email">
            If an account exists for <strong className="text-slate-900 break-words">{email}</strong>, we&apos;ve sent a link to reset your password. The link expires in 1 hour.
          </AuthHeading>
          <Link href="/auth/login" className={authButton}>Back to Sign In</Link>
        </div>
      ) : (
        <>
          <AuthHeading title="Reset your password">Enter the email associated with your account and we&apos;ll send you a reset link.</AuthHeading>
          <form onSubmit={handleSubmit} className="space-y-5">
            <AuthInput label="Email address" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            <SubmitButton busy={isLoading} busyText="Sending...">Send Reset Link</SubmitButton>
          </form>
          <p className="mt-6 pt-6 border-t border-slate-200 text-slate-600">Remembered it? <Link href="/auth/login" className={authLink}>Back to Sign In</Link></p>
        </>
      )}
    </AuthShell>
  );
}
