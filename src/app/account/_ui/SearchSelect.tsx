'use client';
// A dropdown you can type in, for long lists (countries, provinces, states). Keyboard behaviour is the same as the
// pickers on the booking and quote pages.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useListboxNav } from '@/lib/use-listbox-nav';
import { inp } from './kit';

export type Option = { value: string; label: string };

const PANEL_HEIGHT = 320;

export function SearchSelect({ value, onChange, options, placeholder = 'Select', noun, disabled, ...a11y }: {
  value: string; onChange: (value: string) => void; options: Option[]; placeholder?: string;
  /** What the list holds, for the search box: "country", "province". */
  noun: string; disabled?: boolean;
  id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [pos, setPos] = useState<React.CSSProperties | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const q = search.trim().toLowerCase();
  const selected = options.find(o => o.value === value);
  // Names that start with the typed text come first, so "ca" offers Canada before Madagascar.
  const starts = (o: Option) => o.label.toLowerCase().startsWith(q) || o.value.toLowerCase() === q;
  const shown = !q ? options : options
    .filter(o => o.label.toLowerCase().includes(q) || o.value.toLowerCase() === q)
    .sort((a, b) => Number(starts(b)) - Number(starts(a)));

  const nav = useListboxNav({
    panelOpen: open && !!pos, close: () => setOpen(false), count: shown.length,
    selectedIndex: shown.findIndex(o => o.value === value), search,
    onChoose: i => onChange(shown[i].value), btnRef: btn, inputRef: input, listRef: list,
  });

  const toggle = () => { setSearch(''); setOpen(o => !o); };

  useEffect(() => {
    if (!open) { setPos(null); return; }
    // Fixed to the button, below it or above it, whichever has room, so no popup or table can clip it.
    const place = () => {
      const r = btn.current?.getBoundingClientRect();
      if (!r) return;
      const below = window.innerHeight - r.bottom;
      const up = below < PANEL_HEIGHT && r.top > below;
      const width = Math.min(Math.max(r.width, 260), window.innerWidth - 16);
      setPos({
        left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)), width,
        maxHeight: Math.min(PANEL_HEIGHT, (up ? r.top : below) - 12),
        ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
      });
    };
    const outside = (e: MouseEvent) => {
      const at = e.target as Node;
      if (!btn.current?.contains(at) && !panel.current?.contains(at)) setOpen(false);
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('mousedown', outside);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('mousedown', outside);
    };
  }, [open]);

  return (
    <>
      <button ref={btn} type="button" disabled={disabled} onClick={toggle} onKeyDown={e => nav.onButtonKeyDown(e, toggle)}
        aria-haspopup="listbox" aria-expanded={open} {...a11y}
        className={`${inp} !flex items-center justify-between gap-2 text-left ${open ? '!border-[#00529B] ring-[3px] ring-[#00529B]/15' : ''}`}>
        <span className={`truncate min-w-0 ${selected || value ? '' : 'text-slate-500'}`}>{selected?.label || value || placeholder}</span>
        <ChevronDown className={`w-4 h-4 text-slate-500 flex-shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && pos && createPortal(
        <div ref={panel} style={pos} className="fixed z-[110] flex flex-col rounded-xl border border-slate-200 bg-white shadow-[0_16px_40px_-8px_rgba(15,23,42,0.28)] overflow-hidden">
          <div className="relative flex-shrink-0 border-b border-slate-200">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" aria-hidden />
            <input ref={input} type="text" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={nav.onInputKeyDown}
              role="combobox" aria-expanded aria-controls={nav.listId} aria-autocomplete="list" aria-label={`Search ${noun}`}
              aria-activedescendant={shown.length ? nav.optionId(nav.active) : undefined} autoComplete="off" spellCheck={false}
              placeholder={`Search ${noun}`} className="w-full h-11 pl-10 pr-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none" />
          </div>
          <ul ref={list} id={nav.listId} role="listbox" aria-label={noun} className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain p-1.5">
            {shown.length === 0 ? <li role="presentation" className="px-3 py-6 text-sm text-slate-600 text-center">No {noun} matches &ldquo;{search.trim()}&rdquo;</li>
              : shown.map((o, i) => {
                const on = o.value === value;
                return (
                  <li key={o.value} id={nav.optionId(i)} role="option" aria-selected={on}
                    onMouseDown={e => { e.preventDefault(); nav.choose(i); }}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 sm:py-2 rounded-lg text-sm cursor-pointer ${on ? 'font-medium text-[#00529B]' : 'text-slate-800'} ${i === nav.active ? 'bg-slate-100' : 'hover:bg-slate-50'}`}>
                    {o.label}{on && <Check className="w-4 h-4 flex-shrink-0" aria-hidden />}
                  </li>
                );
              })}
          </ul>
        </div>,
        document.body,
      )}
    </>
  );
}
