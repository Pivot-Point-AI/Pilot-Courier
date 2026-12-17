'use client';
// The moving parts of the Services page. The page itself stays a server component so its text is in the HTML.
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

const MAX_TRACKING_LENGTH = 60; // same limit as the Track page

/** Tracking box in the hero: opens the Track page with the number filled in, which runs the lookup straight away. */
export function TrackBox() {
  const router = useRouter();
  const [value, setValue] = useState('');
  const [hint, setHint] = useState('');
  const input = useRef<HTMLInputElement>(null);
  return (
    <form role="search" aria-label="Track a shipment" className="mt-8 max-w-md"
      onSubmit={e => {
        e.preventDefault();
        const n = value.trim().slice(0, MAX_TRACKING_LENGTH);
        if (!n) { setHint('Enter your tracking number first.'); input.current?.focus(); return; }
        router.push(`/track?number=${encodeURIComponent(n)}`);
      }}>
      <label htmlFor="hero-track" className="block text-sm font-medium text-blue-50">Already shipped? Track it here</label>
      <div className="mt-2 flex rounded-lg bg-white p-1 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)] focus-within:ring-2 focus-within:ring-orange-400">
        <input id="hero-track" ref={input} value={value} maxLength={MAX_TRACKING_LENGTH} autoComplete="off" spellCheck={false}
          onChange={e => { setValue(e.target.value); if (hint) setHint(''); }} placeholder="Tracking number"
          aria-describedby={hint ? 'hero-track-hint' : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none" />
        <button type="submit" className="inline-flex items-center gap-2 h-11 px-5 rounded-md bg-brand-navy text-white font-semibold hover:bg-[#123077] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400">
          <Search className="w-4 h-4" aria-hidden /> Track
        </button>
      </div>
      <p id="hero-track-hint" aria-live="polite" className="mt-2 min-h-5 text-sm text-orange-200">{hint}</p>
    </form>
  );
}

/** The services, filterable by the question the visitor arrives with. The cards are rendered on the server
 *  (so every service is in the HTML) and only shown or hidden here. */
export function ServiceGrid({ groups, items }: {
  groups: { id: string; label: string }[];
  items: { group: string; wide?: boolean; node: React.ReactNode }[];
}) {
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? items : items.filter(i => i.group === filter);
  const chips = [{ id: 'all', label: 'All services' }, ...groups];
  return (
    <div>
      <div role="group" aria-label="Filter services" className="-mx-4 px-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {chips.map(c => {
          const n = c.id === 'all' ? items.length : items.filter(i => i.group === c.id).length;
          const on = filter === c.id;
          return (
            <button key={c.id} type="button" aria-pressed={on} onClick={e => { setFilter(c.id); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }}
              className={`inline-flex flex-shrink-0 items-center gap-2 h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00529B] focus-visible:ring-offset-2 ${
                on ? 'bg-brand-navy text-white' : 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:ring-brand-navy hover:text-brand-navy'}`}>
              {c.label}
              <span className={`min-w-[1.5rem] rounded-full px-1.5 text-xs tabular-nums ${on ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>{n}</span>
            </button>
          );
        })}
      </div>
      <ul key={filter} className="mt-6 sm:mt-8 grid sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-5 animate-fade-in motion-reduce:animate-none">
        {shown.map((i, k) => (
          <li key={k} className={`flex ${i.wide ? 'lg:col-span-3' : 'lg:col-span-2'}`}>{i.node}</li>
        ))}
      </ul>
    </div>
  );
}

/** Fades its content up into place the first time it scrolls into view. Shown at once for people who prefer less motion. */
export function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-shown={shown} style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`group/reveal transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${className}`}>
      {children}
    </div>
  );
}
