'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LayoutDashboard, Package, ListChecks, Users, Mail, BookOpen, BarChart3, ScrollText, ShieldCheck, LogOut, Loader2, Menu, Search, X, LifeBuoy, Scale, KeyRound } from 'lucide-react';
import { useAuth } from '@/admin-panel/lib/auth';
import { adminApi } from '@/admin-panel/lib/api';
import { AttentionProvider, useAttention } from '@/admin-panel/lib/attention';
import { DialogProvider } from './Dialog';
import { HAS_SECURITY_PAGE, LOGIN_PATH, p, stripBase } from '@/admin-panel/lib/paths';

const NAV = [
  { group: 'Work', items: [
    { href: '/', label: 'Overview', icon: LayoutDashboard },
    { href: '/queue', label: 'Work queue', icon: ListChecks, badge: 'queue' },
    { href: '/shipments', label: 'Shipments', icon: Package },
    { href: '/adjustments', label: 'Adjustments', icon: Scale, badge: 'adjustments' },
    { href: '/reports', label: 'Reports', icon: BarChart3 },
  ] },
  { group: 'People', items: [
    { href: '/customers', label: 'Customers', icon: Users },
    { href: '/support', label: 'Support', icon: LifeBuoy, badge: 'support' },
    { href: '/newsletter', label: 'Newsletter', icon: Mail },
  ] },
  { group: 'Account', items: [
    { href: '/activity', label: 'Activity log', icon: ScrollText },
    ...(HAS_SECURITY_PAGE ? [{ href: '/security', label: 'Security', icon: ShieldCheck }] : []),
    { href: '/stripe-key', label: 'Stripe key', icon: KeyRound },
    { href: '/guide', label: 'Staff guide', icon: BookOpen },
  ] },
];

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const path = stripBase(usePathname());
  const att = useAttention();
  const [stripeOwner, setStripeOwner] = useState(false);
  useEffect(() => {
    adminApi.stripeKeyAccess().then(r => setStripeOwner(r.data?.allowed === true)).catch(() => {});
  }, []);
  const counts: Record<string, number> = { queue: att.total, support: att.support, adjustments: att.adjustments };
  return (
    <nav aria-label="Main" className="flex-1 px-3 space-y-5 overflow-y-auto">
      {NAV.map(g => (
        <div key={g.group}>
          <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">{g.group}</p>
          <div className="space-y-0.5">
            {g.items.filter(i => i.href !== '/stripe-key' || stripeOwner).map(({ href, label, icon: Icon, badge }) => {
              const active = href === '/' ? path === '/' : path.startsWith(href);
              return (
                <Link key={href} href={p(href)} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 h-9 rounded-lg text-[13px] font-medium transition-colors ${active ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
                  <Icon className="w-4 h-4" aria-hidden />
                  <span className="flex-1">{label}</span>
                  {badge && counts[badge] > 0 && <span aria-label={`${counts[badge]} waiting`} className="min-w-5 h-5 px-1.5 rounded-full bg-orange-700 text-white text-[11px] font-bold flex items-center justify-center">{counts[badge]}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="px-5 h-16 flex items-center gap-2.5 shrink-0">
      <span className="w-8 h-8 rounded-lg bg-brand-orange text-white font-bold text-sm flex items-center justify-center">PC</span>
      <span className="leading-tight"><span className="block text-sm font-bold text-white">Pilot Courier</span><span className="block text-[11px] text-white/50">Admin</span></span>
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => { setOpen(false); }, [path]);

  // Press "/" anywhere (outside a text field) to jump to the shipment search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || el?.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault(); searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (v) { router.push(p(`/shipments?q=${encodeURIComponent(v)}`)); setQ(''); }
  };

  const account = user && (
    <div className="p-4 border-t border-white/10">
      <p className="text-[13px] font-semibold text-white truncate">{user.firstName} {user.lastName}</p>
      <p className="text-xs text-white/50 truncate mb-3">{user.email}</p>
      <button onClick={logout} className="flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors"><LogOut className="w-3.5 h-3.5" aria-hidden /> Sign out</button>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:rounded-lg">Skip to content</a>

      <aside className="hidden lg:flex w-60 shrink-0 bg-brand-navy flex-col sticky top-0 h-screen"><Brand /><Nav />{account}</aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="w-64 bg-brand-navy flex flex-col h-full"><Brand /><Nav onNavigate={() => setOpen(false)} />{account}</div>
          <button className="flex-1 bg-black/40" aria-label="Close menu" onClick={() => setOpen(false)} />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-[color:var(--line)] px-4 lg:px-8 flex items-center gap-3">
          <button className="lg:hidden p-2 -ml-2 text-slate-600" aria-label="Open menu" onClick={() => setOpen(o => !o)}>{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
          <form onSubmit={search} role="search" className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden />
            <input ref={searchRef} className="input pl-9" placeholder="Find a shipment, tracking number or email  ( / )" aria-label="Find a shipment" value={q} onChange={e => setQ(e.target.value)} />
          </form>
        </header>
        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

export default function PanelShell({ children }: { children: React.ReactNode }) {
  const { user, ready, signedIn, forbidden } = useAuth();
  const router = useRouter();
  useEffect(() => { if (ready && !signedIn) router.replace(LOGIN_PATH); }, [ready, signedIn, router]);
  // A customer who opens /admin is sent to the home page instead of being shown a dead end.
  useEffect(() => { if (forbidden) router.replace('/'); }, [forbidden, router]);

  if (forbidden) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-orange" /></div>;
  }
  if (!ready || !user) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-orange" /></div>;
  }
  return <DialogProvider><AttentionProvider><Frame>{children}</Frame></AttentionProvider></DialogProvider>;
}
