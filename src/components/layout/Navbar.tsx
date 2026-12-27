'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Menu, X, ChevronDown, LogOut, LayoutDashboard, Bell, Calculator, User, Settings, Clock } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { useT } from '@/lib/i18n';

// ── Authenticated 4-tab navbar (netParcel style) ──────────────────────────────
function AuthNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const t = useT();
  const [dropOpen, setDropOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setDropOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const tabs = [
    {
      href: '/quote',
      label: t('quickQuote').toUpperCase(),
      active: pathname.startsWith('/quote'),
      icon: <Calculator className="w-4 h-4 flex-shrink-0" />,
    },
    {
      href: '/booking',
      label: t('rateShip').toUpperCase(),
      active: pathname.startsWith('/booking'),
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
      ),
    },
    {
      href: '/account/shipments',
      label: t('history').toUpperCase(),
      active: pathname.startsWith('/account/shipments') || pathname.startsWith('/track'),
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
    },
    {
      href: '/account/payment',
      label: t('myAccount').toUpperCase(),
      active: pathname.startsWith('/account') && !pathname.startsWith('/account/shipments'),
      icon: (
        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      ),
    },
  ];

  
  return (
    <header className="bg-white absolute top-0 left-0 right-0 shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0 mr-8">
            <Image src="/images/logo.png" alt="Pilot Courier" width={542} height={622} sizes="64px" className="h-[72px] w-auto" priority />
          </Link>

          {/* Tabs */}
          <nav className="hidden md:flex items-center justify-end h-full flex-1">
            {tabs.map(({ href, label, active, icon }) => (
              <Link
                key={href}
                href={href}
                className={`relative flex items-center gap-2 h-full px-5 text-[13px] font-semibold tracking-wide transition-colors ${
                  active ? 'text-[#1B2B6B]' : 'text-gray-500 hover:text-[#1B2B6B]'
                }`}
              >
                {icon}
                <span>{label}</span>
                {active && <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t bg-[#FF6B00]" />}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(v => !v)} className="md:hidden p-2 text-gray-500 hover:text-[#1B2B6B] transition-colors">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button className="relative p-2 text-gray-400 hover:text-[#1B2B6B] transition-colors">
              <Bell className="w-[18px] h-[18px]" />
            </button>

            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setDropOpen(v => !v)}
                className="flex items-center gap-2 pl-2 pr-1 py-1.5 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <span className="w-7 h-7 rounded-full bg-[#1B2B6B] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {user?.firstName?.[0]?.toUpperCase()}
                </span>
                <span className="hidden sm:block font-medium">{t('welcome')}, {user?.firstName}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-1 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-800">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
                  </div>
                  <Link href="/settings" onClick={() => setDropOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                    <Settings className="w-4 h-4 text-[#1B2B6B]" /> {t('settings')}
                  </Link>
                  {user?.role === 'admin' && (
                    <Link href="/admin" onClick={() => setDropOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                      <LayoutDashboard className="w-4 h-4 text-[#1B2B6B]" /> {t('adminDashboard')}
                    </Link>
                  )}
                  <button
                    onClick={() => { logout(); setDropOpen(false); router.push('/'); }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" /> {t('signOut')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 py-2 space-y-1">
            {tabs.map(({ href, label, active, icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  active ? 'bg-orange-50 text-[#1B2B6B]' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {icon}
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

// ── Public navbar (for guests) ────────────────────────────────────────────────
function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/booking', label: 'Start Shipping' },
    { href: '/about', label: 'About Us' },
    { href: '/services', label: 'Services' },
    { href: '/how-it-works', label: 'How It Works' },
    { href: '/track', label: 'Track' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header className={`absolute top-0 left-0 right-0 bg-white transition-shadow duration-200 border-b-2 border-[#1B2B6B]/10 ${scrolled ? 'shadow-lg' : 'shadow-md'}`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-24">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <Image src="/images/logo.png" alt="Pilot Courier" width={542} height={622} sizes="77px" className="h-[88px] w-auto" priority />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            <Link href="/" className={`px-3.5 py-2 rounded-lg text-[15px] font-semibold transition-colors ${
                pathname === '/' ? 'text-[#FF6B00]' : 'text-gray-700 hover:text-[#1B2B6B] hover:bg-gray-50'
              }`}>
              Home
            </Link>
            <Link href="/quote" className="inline-flex items-center gap-2 bg-[#FF6B00] hover:bg-[#e55f00] text-white text-[14px] font-bold px-5 py-2.5 rounded-lg transition-colors shadow-sm">
              Get a Quote
            </Link>
            {navLinks.filter(link => link.href !== '/').map(link => (
              <Link key={link.href} href={link.href}
                className={`px-3.5 py-2 rounded-lg text-[15px] font-semibold transition-colors ${
                  pathname === link.href ? 'text-[#FF6B00]' : 'text-gray-700 hover:text-[#1B2B6B] hover:bg-gray-50'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link href="/auth/login" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#1B2B6B] px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <User className="w-4 h-4" />
              Sign In
            </Link>
          </div>

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 py-4 px-2 space-y-1 shadow-lg rounded-b-2xl">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                className={`block px-4 py-3 rounded-xl text-[13.5px] font-semibold transition-colors ${
                  pathname === link.href ? 'bg-orange-50 text-[#FF6B00]' : 'text-gray-700 hover:bg-gray-50'
                }`}>
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/auth/login" onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 text-[13.5px] font-semibold px-6 py-3 rounded-lg text-[#1B2B6B] hover:bg-gray-50 transition-colors">
                <User className="w-4 h-4" />
                Sign In
              </Link>
              <Link href="/quote" onClick={() => setMobileOpen(false)}
                className="block text-center bg-[#FF6B00] hover:bg-[#e55f00] text-white text-[13.5px] font-bold px-6 py-3 rounded-lg transition-colors">
                Get a Quote
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

// ── Thin stripe above the navbar ──────────────────────────────────────────────
// Says 24/7 about the online tools only: phone and email support is Monday to Friday (COMPANY.hours).
// 36px tall (h-9) and scrolls away; HeroSection's one-screen height counts it.
function TopStripe() {
  return (
    <div className="flex h-9 shrink-0 items-center justify-center gap-2 bg-[#0b2459] px-4 text-xs sm:text-[13px] font-medium text-white whitespace-nowrap">
      <Clock className="h-4 w-4 shrink-0 text-[#ff8a00] drop-shadow-[0_0_5px_rgba(255,138,0,0.9)]" aria-hidden="true" />
      <p className="stripe-glow">
        <span className="font-bold">Ship online 24/7</span>
        <span className="mx-2 text-white/50" aria-hidden="true">|</span>
        <span className="sm:hidden">Quote and book anytime</span>
        <span className="hidden sm:inline">Get quotes, book and print labels anytime</span>
      </p>
    </div>
  );
}

// ── Main export: auto-switches based on auth ──────────────────────────────────
// Uses a mounted guard so server and client render the same thing initially,
// avoiding the React hydration mismatch caused by localStorage-dependent auth state.
export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => { setMounted(true); }, []);

  // The zero-height sticky wrapper keeps the navbar out of the page flow (pages clear it with their own top
  // padding), and pins it to the top of the screen once the stripe has scrolled away.
  return (
    <>
      <TopStripe />
      <div className="sticky top-0 z-50 h-0">
        {/* Before mount, always render the public nav (matches server render) */}
        {mounted && isAuthenticated ? <AuthNavbar /> : <PublicNavbar />}
      </div>
    </>
  );
}
