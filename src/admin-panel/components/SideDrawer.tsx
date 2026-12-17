'use client';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// The slide-over panel shell used for customers, tickets and messages (the shipment drawer has its own copy).
export default function SideDrawer({ title, subtitle, onClose, children }: { title: string; subtitle?: React.ReactNode; onClose: () => void; children: React.ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-[34rem] bg-white h-full overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white/95 backdrop-blur z-10 px-6 py-4 border-b border-[color:var(--line)] flex items-start gap-3">
          <div className="flex-1 min-w-0"><p className="text-base font-bold text-brand-navy truncate">{title}</p>{subtitle && <div className="mt-1 text-sm text-slate-500">{subtitle}</div>}</div>
          <button ref={closeRef} onClick={onClose} aria-label="Close" className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-6">{children}</div>
      </aside>
    </div>
  );
}

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-6"><h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">{title}</h3><div className="border-t border-slate-100 pt-1.5">{children}</div></section>;
}
export function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="flex justify-between gap-6 py-1.5 text-[13px]"><span className="text-slate-400 shrink-0">{k}</span><span className="text-right text-slate-800 break-words min-w-0">{v || '—'}</span></div>;
}
