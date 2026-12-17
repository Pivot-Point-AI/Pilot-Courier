'use client';
// The visual vocabulary of the My Account area. Every account tab is built from these pieces, so a button, field,
// table or popup looks and behaves the same on all of them.
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Loader2, SlidersHorizontal, X, type LucideIcon } from 'lucide-react';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2';

/** Text inputs. 16px on phones, because iOS zooms the page into anything smaller. */
export const inp =
  'block w-full h-11 sm:h-10 px-3 rounded-lg border border-slate-300 bg-white text-base sm:text-sm text-slate-900 placeholder:text-slate-500 transition-colors ' +
  'hover:border-slate-400 focus:outline-none focus:border-[#00529B] focus:ring-[3px] focus:ring-[#00529B]/15 ' +
  'disabled:bg-slate-50 disabled:text-slate-600 disabled:border-slate-200 disabled:hover:border-slate-200 ' +
  'aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-500/15';

export const link = `text-[#00529B] font-medium hover:underline underline-offset-2 rounded-sm ${FOCUS}`;

// ── Buttons ───────────────────────────────────────────────────────────────────
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
const VARIANT: Record<Variant, string> = {
  primary: 'bg-[#00529B] text-white hover:bg-[#00417c] active:bg-[#003566]',
  secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
};

export const btn = (variant: Variant = 'secondary') =>
  `inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-4 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${FOCUS} ${VARIANT[variant]}`;

export function Button({ variant = 'secondary', busy, icon: Icon, className, children, type = 'button', disabled, ...rest }: {
  variant?: Variant; busy?: boolean; icon?: LucideIcon;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} disabled={disabled || busy} className={cx(btn(variant), className)} {...rest}>
      {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : Icon ? <Icon className="w-4 h-4" aria-hidden /> : null}
      {children}
    </button>
  );
}

export function IconButton({ label, icon: Icon, danger, busy, ...rest }: {
  label: string; icon: LucideIcon; danger?: boolean; busy?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" title={label} aria-label={label} disabled={busy}
      className={cx('inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 transition-colors disabled:opacity-50', FOCUS,
        danger ? 'hover:bg-red-50 hover:text-red-600' : 'hover:bg-slate-100 hover:text-[#00529B]')} {...rest}>
      {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : <Icon className="w-4 h-4" aria-hidden />}
    </button>
  );
}

// ── Page structure ────────────────────────────────────────────────────────────
export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-600 max-w-[68ch]">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2 flex-shrink-0 [&>*]:flex-1 sm:[&>*]:flex-initial">{children}</div>}
    </div>
  );
}

export function Panel({ title, action, className, children }: { title?: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cx('bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden', className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="px-6 py-14 flex flex-col items-center text-center">
      <Icon className="w-8 h-8 text-slate-400" strokeWidth={1.5} aria-hidden />
      <p className="mt-4 text-base font-semibold text-slate-900">{title}</p>
      {children && <p className="mt-1.5 text-sm text-slate-600 max-w-[52ch] text-balance">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingRows({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y divide-slate-100">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-6 px-5 sm:px-6 py-4 animate-pulse motion-reduce:animate-none">
          <div className="h-3.5 w-1/4 rounded bg-slate-200" />
          <div className="h-3.5 w-1/5 rounded bg-slate-100" />
          <div className="h-3.5 w-1/6 rounded bg-slate-100 hidden sm:block" />
          <div className="h-3.5 w-16 rounded bg-slate-100 ml-auto" />
        </div>
      ))}
    </div>
  );
}

export function Alert({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div role="alert" className={cx('rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800', className)}>{children}</div>;
}

// ── Status ────────────────────────────────────────────────────────────────────
export type Tone = 'green' | 'blue' | 'indigo' | 'amber' | 'orange' | 'red' | 'gray';
const TONE: Record<Tone, string> = {
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  blue: 'bg-sky-50 text-sky-800 ring-sky-600/20',
  indigo: 'bg-indigo-50 text-indigo-800 ring-indigo-600/20',
  red: 'bg-red-50 text-red-800 ring-red-600/20',
  amber: 'bg-amber-50 text-amber-900 ring-amber-600/25',
  orange: 'bg-orange-50 text-orange-800 ring-orange-600/20',
  gray: 'bg-slate-100 text-slate-700 ring-slate-500/20',
};
export function Pill({ tone = 'gray', children }: { tone?: Tone; children: React.ReactNode }) {
  return <span className={cx('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ring-1 ring-inset', TONE[tone])}>{children}</span>;
}

// ── Form controls ─────────────────────────────────────────────────────────────
/** Label above its control. `children` gets the ids, so the label, hint and error are all announced with the field. */
export function Field({ label, required, error, hint, className, children }: {
  label: string; required?: boolean; error?: string; hint?: string; className?: string;
  children: (a: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode;
}) {
  const id = useId();
  const note = error || hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="block mb-1.5 text-sm font-medium text-slate-700">
        {label}{required && <span className="text-red-600" aria-hidden> *</span>}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && <p id={`${id}-note`} className={cx('mt-1.5 text-[13px] leading-snug', error ? 'text-red-700' : 'text-slate-600')}>{note}</p>}
    </div>
  );
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={cx('relative block', className)}>
      <select className={cx(inp, 'appearance-none pr-9 cursor-pointer disabled:cursor-default')} {...rest}>{children}</select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" aria-hidden />
    </span>
  );
}

export function Checkbox({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-2.5 py-1 text-sm text-slate-700 cursor-pointer">
      <input type="checkbox" className={`w-[18px] h-[18px] rounded accent-[#00529B] ${FOCUS}`} {...rest} /> {label}
    </label>
  );
}

export function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <p id={id} className="text-sm font-medium text-slate-700">{label}</p>
        {hint && <p className="mt-0.5 text-[13px] text-slate-600">{hint}</p>}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} onClick={() => onChange(!checked)}
        className={cx('relative flex-shrink-0 w-11 h-6 rounded-full transition-colors', FOCUS, checked ? 'bg-[#00529B]' : 'bg-slate-400')}>
        <span className={cx('absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none', checked && 'translate-x-5')} />
      </button>
    </div>
  );
}

// ── Tables ────────────────────────────────────────────────────────────────────
export type Column = string | { label: string; right?: boolean; hidden?: boolean };

export function Table({ columns, minWidth, children }: { columns: Column[]; minWidth?: number; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-slate-700" style={{ minWidth }}>
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            {columns.map((c, i) => {
              const col = typeof c === 'string' ? { label: c } : c;
              return (
                <th key={i} scope="col" className={cx('px-4 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6 py-3 text-[13px] font-medium text-slate-600 whitespace-nowrap', 'right' in col && col.right ? 'text-right' : 'text-left')}>
                  {'hidden' in col && col.hidden ? <span className="sr-only">{col.label}</span> : col.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 animate-fade-in motion-reduce:animate-none">{children}</tbody>
      </table>
    </div>
  );
}

/** True when a click landed on a control of its own (or the person was selecting text), so a clickable row should not open. */
export const clickedControl = (e: React.MouseEvent) =>
  !!(e.target as HTMLElement).closest('a,button,input,select,textarea,label,[role="button"]') || !!window.getSelection()?.toString();

/** A table row. With `onOpen`, a click anywhere on the row opens it (the row keeps its own link or button for keyboards). */
export const Tr = ({ children, onOpen, selected }: { children: React.ReactNode; onOpen?: () => void; selected?: boolean }) => (
  <tr onClick={onOpen ? e => { if (!clickedControl(e)) onOpen(); } : undefined}
    className={cx('transition-colors', selected ? 'bg-sky-50' : 'hover:bg-slate-50', onOpen && 'cursor-pointer')}>
    {children}
  </tr>
);

export function Td({ right, strong, nowrap, className, children }: { right?: boolean; strong?: boolean; nowrap?: boolean; className?: string; children?: React.ReactNode }) {
  return (
    <td className={cx('px-4 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6 py-3 align-middle', right && 'text-right tabular-nums', strong && 'font-medium text-slate-900', nowrap && 'whitespace-nowrap', className)}>
      {children}
    </td>
  );
}

/** The phone version of a table row: title, a few labelled facts, then the actions. */
export function RowCard({ title, subtitle, badge, facts, actions, onOpen }: {
  title: React.ReactNode; subtitle?: React.ReactNode; badge?: React.ReactNode; facts?: [string, React.ReactNode][]; actions?: React.ReactNode;
  /** Tapping the card (anywhere but its buttons) opens it. */
  onOpen?: () => void;
}) {
  return (
    <li onClick={onOpen ? e => { if (!clickedControl(e)) onOpen(); } : undefined}
      className={cx('px-5 py-4 transition-colors', onOpen && 'cursor-pointer active:bg-slate-50')}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-slate-900 break-words">{title}</div>
          {subtitle && <div className="mt-0.5 text-sm text-slate-600 break-words">{subtitle}</div>}
        </div>
        {(badge || onOpen) && (
          <div className="flex items-center gap-1 flex-shrink-0 pt-0.5">
            {badge}
            {onOpen && <ChevronRight className="w-4 h-4 text-slate-400 -mr-1" aria-hidden />}
          </div>
        )}
      </div>
      {facts && facts.length > 0 && (
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
          {facts.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-[13px] text-slate-600">{k}</dt>
              <dd className="text-sm text-slate-900 break-words tabular-nums">{v || '—'}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions && <div className="mt-3.5 flex flex-wrap gap-2 [&>*]:flex-1">{actions}</div>}
    </li>
  );
}
export const RowCards = ({ children }: { children: React.ReactNode }) => <ul className="md:hidden divide-y divide-slate-200 animate-fade-in motion-reduce:animate-none">{children}</ul>;

/**
 * Wraps a search form. On phones and tablets the form folds away behind one line (what is shown, how many filters are on)
 * and closes itself again after a search; on wide screens it is always open. The form inside is unchanged.
 */
export function MobileFilters({ count = 0, summary, defaultOpen = false, children }: {
  count?: number; summary?: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <>
      <div className={cx('lg:hidden flex items-center justify-between gap-3 px-5 sm:px-6 py-3', open && 'border-b border-slate-200')}>
        <p className="min-w-0 text-sm text-slate-600">{summary ?? (count > 0 ? `${count} ${count === 1 ? 'filter' : 'filters'} on` : 'Showing everything')}</p>
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={id}
          className={cx('flex-shrink-0 inline-flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors', FOCUS)}>
          <SlidersHorizontal className="w-4 h-4" aria-hidden />
          {open ? 'Hide' : 'Search'}
          {count > 0 && <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-[#00529B] text-white text-xs font-semibold inline-flex items-center justify-center tabular-nums">{count}</span>}
          <ChevronDown className={cx('w-4 h-4 text-slate-500 transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
        </button>
      </div>
      <div id={id} className={open ? '' : 'hidden lg:block'}
        onSubmitCapture={() => { if (window.matchMedia('(max-width: 1023px)').matches) setOpen(false); }}>
        {children}
      </div>
    </>
  );
}

/** Copies `text` and shows a tick for a moment, so the person sees it worked. */
export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* the text stays visible to copy by hand */ }
  };
  return (
    <button type="button" onClick={copy} title={done ? 'Copied' : label} aria-label={done ? 'Copied' : label}
      className={cx('inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors', done ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500 hover:bg-slate-100 hover:text-[#00529B]', FOCUS)}>
      {done ? <Check className="w-4 h-4" aria-hidden /> : <Copy className="w-4 h-4" aria-hidden />}
      <span className="sr-only" aria-live="polite">{done ? 'Copied' : ''}</span>
    </button>
  );
}

/** Previous / next, plus up to seven page numbers when `numbered` (on phones the numbers give way to "Page 2 of 9"). */
export function Pager({ page, pages, busy, numbered, onPage }: { page: number; pages: number; busy?: boolean; numbered?: boolean; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  const step = cx('inline-flex items-center justify-center min-w-9 h-9 px-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors', FOCUS);
  const first = Math.max(1, Math.min(page - 3, pages - 6));
  return (
    <nav aria-label="Pages" className="flex items-center gap-1.5 text-sm text-slate-600 tabular-nums">
      <span className={cx('mr-1.5', numbered && 'sm:sr-only')}>Page {page} of {pages}</span>
      <button type="button" className={step} disabled={page <= 1 || busy} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft className="w-4 h-4" aria-hidden /></button>
      {numbered && Array.from({ length: Math.min(7, pages) }, (_, i) => first + i).map(n => (
        <button key={n} type="button" onClick={() => onPage(n)} aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined}
          className={cx(step, 'hidden sm:inline-flex', n === page && '!bg-[#00529B] !border-[#00529B] text-white font-semibold')}>{n}</button>
      ))}
      <button type="button" className={step} disabled={page >= pages || busy} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight className="w-4 h-4" aria-hidden /></button>
    </nav>
  );
}

// ── Popup ─────────────────────────────────────────────────────────────────────
const WIDTH = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl' };
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])';

/**
 * Title bar and footer stay put; only the body scrolls. On phones it rises from the bottom edge, full width.
 * A click on the backdrop does nothing on purpose: it would throw away a half-filled form.
 * With `onSubmit` the popup is a form, so Enter saves.
 */
export function Modal({ title, description, size = 'md', busy, error, footer, onClose, onSubmit, children }: {
  title: string; description?: string; error?: string; size?: keyof typeof WIDTH; busy?: boolean; footer: React.ReactNode;
  onClose: () => void; onSubmit?: () => void; children: React.ReactNode;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = busy ? () => {} : onClose;
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!ready) return;
    const before = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close.current(); return; }
      if (e.key !== 'Tab' || !box.current) return;
      const items = Array.from(box.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const [first, last] = [items[0], items[items.length - 1]];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === box.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, [ready]);

  if (!ready) return null;
  const Body = onSubmit ? 'form' : 'div';
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 bg-slate-900/50 animate-[fadeIn_.15s_ease-out] motion-reduce:animate-none">
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id}
        className={cx('flex flex-col w-full max-h-[92dvh] sm:max-h-[88dvh] bg-white rounded-t-2xl sm:rounded-2xl shadow-[0_24px_64px_-12px_rgba(15,23,42,0.35)] focus:outline-none animate-modal-in motion-reduce:animate-none', WIDTH[size])}>
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200">
          <div className="min-w-0">
            <h2 id={id} className="text-lg font-semibold text-slate-900">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-slate-600">{description}</p>}
          </div>
          <button type="button" onClick={() => close.current()} aria-label="Close" className={cx('-mr-2 -mt-1 p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors', FOCUS)}>
            <X className="w-5 h-5" aria-hidden />
          </button>
        </div>
        <Body className="flex flex-col min-h-0" {...(onSubmit ? { noValidate: true, onSubmit: (e: React.FormEvent) => { e.preventDefault(); if (!busy) onSubmit(); } } : {})}>
          <div className="overflow-y-auto px-5 sm:px-6 py-5">{children}</div>
          {error && <Alert className="mx-5 sm:mx-6 mb-4">{error}</Alert>}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 px-5 sm:px-6 py-4 border-t border-slate-200 bg-slate-50 sm:rounded-b-2xl">{footer}</div>
        </Body>
      </div>
    </div>,
    document.body,
  );
}

/** A titled group of fields inside a popup. */
export function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 pt-6 first:pt-0">
      <legend className="float-left w-full mb-4 text-[15px] font-semibold text-slate-900">{title}</legend>
      <div className="clear-both grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">{children}</div>
    </fieldset>
  );
}
