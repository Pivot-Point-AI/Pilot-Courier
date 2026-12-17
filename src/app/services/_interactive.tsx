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

/** A menu of the page's sections that stays under the site header and highlights the one being read. */
export function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const [top, setTop] = useState(96);
  const bar = useRef<HTMLDivElement>(null);

  // Sit right under the fixed site header, whatever its height (it differs when signed in).
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const measure = () => setTop(Math.round(header.getBoundingClientRect().height));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(header);
    return () => ro.disconnect();
  }, []);

  // The section crossing the middle of the screen is the one being read.
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);

  // On phones the menu scrolls sideways: keep the highlighted entry in view (moves the menu only, never the page).
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const box = bar.current;
    if (el && box) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <nav aria-label="On this page" style={{ top }} className="sticky z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div ref={bar} className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sections.map(s => {
          const on = s.id === active;
          return (
            <a key={s.id} href={`#${s.id}`} data-id={s.id} aria-current={on ? 'location' : undefined}
              className={`relative flex-shrink-0 px-3 py-3.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00529B] ${on ? 'text-brand-navy' : 'text-slate-600 hover:text-slate-900'}`}>
              {s.label}
              <span aria-hidden className={`absolute left-3 right-3 bottom-0 h-0.5 rounded-full bg-orange-600 transition-transform duration-300 motion-reduce:transition-none ${on ? 'scale-x-100' : 'scale-x-0'}`} />
            </a>
          );
        })}
      </div>
    </nav>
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
