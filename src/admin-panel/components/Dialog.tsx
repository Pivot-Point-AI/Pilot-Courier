'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

// A confirm / prompt that looks like the rest of the panel, replacing window.confirm and window.prompt.
// const dialog = useDialog(); if (await dialog.confirm({ title: '…' })) …; const text = await dialog.prompt({ … })
export interface ConfirmOptions { title: string; message?: React.ReactNode; confirmLabel?: string; cancelLabel?: string; tone?: 'primary' | 'danger' | 'warn' }
export interface PromptOptions extends ConfirmOptions { label: string; defaultValue?: string; placeholder?: string; type?: 'text' | 'number'; multiline?: boolean; required?: boolean }

type Pending =
  | { kind: 'confirm'; opts: ConfirmOptions; resolve: (v: boolean) => void }
  | { kind: 'prompt'; opts: PromptOptions; resolve: (v: string | null) => void };

interface Api { confirm: (o: ConfirmOptions) => Promise<boolean>; prompt: (o: PromptOptions) => Promise<string | null> }
const Ctx = createContext<Api>({ confirm: async () => false, prompt: async () => null });
export const useDialog = () => useContext(Ctx);

const TONE = { primary: 'btn btn-primary', danger: 'btn !bg-red-600 !border-red-600 text-white hover:!bg-red-700', warn: 'btn btn-primary' } as const;

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [value, setValue] = useState('');
  const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);

  const confirm = useCallback((opts: ConfirmOptions) => new Promise<boolean>(resolve => { setPending({ kind: 'confirm', opts, resolve }); }), []);
  const prompt = useCallback((opts: PromptOptions) => new Promise<string | null>(resolve => { setValue(opts.defaultValue ?? ''); setPending({ kind: 'prompt', opts, resolve }); }), []);

  const close = useCallback((answer: boolean) => {
    setPending(cur => {
      if (!cur) return null;
      if (cur.kind === 'confirm') cur.resolve(answer);
      else cur.resolve(answer ? value : null);
      return null;
    });
  }, [value]);

  useEffect(() => {
    if (!pending) return;
    (pending.kind === 'prompt' ? fieldRef.current : okRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(false); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [pending, close]);

  const blocked = pending?.kind === 'prompt' && pending.opts.required && !value.trim();
  const o = pending?.opts;
  return (
    <Ctx.Provider value={{ confirm, prompt }}>
      {children}
      {pending && o && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/50" onMouseDown={() => close(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6" onMouseDown={e => e.stopPropagation()}>
            <h2 id="dlg-title" className="text-base font-bold text-brand-navy">{o.title}</h2>
            {o.message && <div className="mt-2 text-sm text-slate-600 whitespace-pre-line">{o.message}</div>}
            {pending.kind === 'prompt' && (
              <label className="block mt-4 text-[13px] font-medium text-slate-700">{pending.opts.label}
                {pending.opts.multiline
                  ? <textarea ref={fieldRef} className="input !h-24 py-2 mt-1" value={value} placeholder={pending.opts.placeholder} onChange={e => setValue(e.target.value)} />
                  : <input ref={fieldRef} className="input mt-1" type={pending.opts.type || 'text'} step={pending.opts.type === 'number' ? '0.01' : undefined} value={value} placeholder={pending.opts.placeholder}
                      onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !blocked) close(true); }} />}
              </label>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn btn-outline" onClick={() => close(false)}>{o.cancelLabel || 'Cancel'}</button>
              <button ref={okRef} className={TONE[o.tone || 'primary']} disabled={!!blocked} onClick={() => close(true)}>{o.confirmLabel || 'Confirm'}</button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
