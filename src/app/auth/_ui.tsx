'use client';
// The frame and controls shared by sign in, create account, forgot password and reset password.
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Field, inp } from '../account/_ui/kit';

export const authLink = 'font-semibold text-[#00529B] hover:underline underline-offset-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2';
export const authButton =
  'w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-orange-700 text-white text-base font-semibold hover:bg-orange-800 transition-colors ' +
  'disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';
const control = `${inp} !h-12 sm:!text-base`;

export function AuthShell({ headline, lead, aside, home = true, children }: {
  headline: React.ReactNode; lead: string; aside?: React.ReactNode; home?: boolean; children: React.ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* The photo panel stays in view while a longer form scrolls. */}
      <div className="hidden lg:flex relative isolate lg:sticky lg:top-0 h-[100dvh] flex-col justify-between overflow-hidden bg-brand-navy p-10 xl:p-14">
        <Image src="/images/hero.webp" alt="" fill priority sizes="50vw" className="-z-20 object-cover object-[62%_50%]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(9,27,74,0.55)_0%,rgba(9,27,74,0.45)_30%,rgba(9,27,74,0.93)_68%,rgba(9,27,74,0.97)_100%)]" />
        <Link href="/" aria-label="Pilot Courier home" className="self-start bg-white rounded-xl p-2.5 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy">
          <Image src="/images/logo.webp" alt="" width={56} height={64} className="h-14 w-auto block" />
        </Link>
        <div>
          <p className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.08] text-white text-balance">{headline}</p>
          <p className="mt-4 text-lg leading-relaxed text-blue-50 max-w-[44ch]">{lead}</p>
          {aside}
          <p className="mt-10 text-sm text-blue-100">© {new Date().getFullYear()} Pilot Courier. All rights reserved.</p>
        </div>
      </div>

      <main className="min-h-[100dvh] flex flex-col items-center justify-center px-5 sm:px-8 py-10">
        <div className="w-full max-w-[440px]">
          <Link href="/" aria-label="Pilot Courier home" className="lg:hidden inline-block mb-8">
            <Image src="/images/logo.webp" alt="" width={56} height={64} className="h-16 w-auto" />
          </Link>
          {children}
          {home && (
            <Link href="/" className="mt-8 inline-flex items-center gap-1.5 py-1 text-sm text-slate-600 hover:text-slate-900 hover:underline underline-offset-2">
              <ArrowLeft className="w-4 h-4" aria-hidden /> Back to Home
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h1 className="text-3xl font-bold tracking-tight text-brand-navy">{title}</h1>
      {children && <p className="mt-2 text-base text-slate-600">{children}</p>}
    </div>
  );
}

export function AuthInput({ label, hint, ...rest }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <Field label={label} hint={hint}>{a => <input className={control} {...rest} {...a} aria-invalid={undefined} />}</Field>;
}

/** Password box with a show / hide button. Pass `shown` to follow another box instead of having its own button. */
export function PasswordInput({ label, hint, shown, onToggle, ...rest }: {
  label: string; hint?: string; shown?: boolean; onToggle?: () => void;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint}>
      {a => (
        <span className="relative block">
          <input type={shown ? 'text' : 'password'} className={`${control} ${onToggle ? 'pr-12' : ''}`} {...rest} {...a} aria-invalid={undefined} />
          {onToggle && (
            <button type="button" onClick={onToggle} aria-label={shown ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B]">
              {shown ? <EyeOff className="w-5 h-5" aria-hidden /> : <Eye className="w-5 h-5" aria-hidden />}
            </button>
          )}
        </span>
      )}
    </Field>
  );
}

export const usePasswordToggle = () => {
  const [shown, setShown] = useState(false);
  return { shown, onToggle: () => setShown(v => !v) };
};

export function SubmitButton({ busy, busyText, children }: { busy: boolean; busyText: string; children: React.ReactNode }) {
  return <button type="submit" disabled={busy} className={authButton}>{busy ? <><Loader2 className="w-5 h-5 animate-spin" aria-hidden /> {busyText}</> : children}</button>;
}

export const AuthLoading = () => (
  <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#00529B]" aria-label="Loading" /></div>
);
