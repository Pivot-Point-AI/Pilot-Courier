'use client';
import { useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { BookUser, Box, FileText, LifeBuoy, Quote, Store, Tag, Truck, UserRound, type LucideIcon } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/lib/store';
import { useT, type I18nKey } from '@/lib/i18n';

const SUB_TABS: { href: string; key: I18nKey; icon: LucideIcon }[] = [
  { href: '/account/payment',   key: 'tabPayment',   icon: UserRound },
  { href: '/account/addresses', key: 'tabAddresses', icon: BookUser },
  { href: '/account/invoices',  key: 'tabInvoices',  icon: FileText },
  { href: '/account/stores',    key: 'tabStores',    icon: Store },
  { href: '/account/carriers',  key: 'tabCarriers',  icon: Truck },
  { href: '/account/products',  key: 'tabProducts',  icon: Tag },
  { href: '/account/packages',  key: 'tabPackages',  icon: Box },
  { href: '/account/quotes',    key: 'tabQuotes',    icon: Quote },
  { href: '/account/tickets',   key: 'tabTickets',   icon: LifeBuoy },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, fetchMe } = useAuthStore();
  const t = useT();
  const strip = useRef<HTMLDivElement>(null);

  const isMyAccount = !pathname.startsWith('/account/shipments');
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`) || (href === '/account/payment' && pathname === '/account');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    fetchMe();
  }, [isAuthenticated]);

  // On narrow screens the strip scrolls sideways: bring the current tab into view (without moving the page itself).
  useEffect(() => {
    const box = strip.current;
    const tab = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && tab) box.scrollLeft = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[#f5f6f8] flex flex-col">
      {/* Navbar auto-shows AuthNavbar since user is logged in */}
      <Navbar />
      <div className="h-20 shrink-0" aria-hidden="true" />{/* clears the navbar */}

      {/* Sub-nav — only for My Account pages, not History & Tracking */}
      {isMyAccount && (
        <nav aria-label={t('myAccount')} className="bg-white border-b border-slate-200 sticky top-20 z-40">
          <div ref={strip} className="relative max-w-7xl mx-auto px-2 flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SUB_TABS.map(({ href, key, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link key={href} href={href} aria-current={active ? 'page' : undefined}
                  className={`group relative flex flex-shrink-0 xl:flex-1 items-center justify-center gap-2 px-3.5 h-[52px] text-sm whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00529B] ${
                    active ? 'font-semibold text-[#00529B]' : 'font-medium text-slate-600 hover:text-slate-900'
                  }`}>
                  <Icon className={`w-4 h-4 ${active ? '' : 'text-slate-500 group-hover:text-slate-700'}`} aria-hidden />
                  {t(key)}
                  {active && <span className="absolute bottom-0 inset-x-2 h-[3px] rounded-t bg-[#00529B]" aria-hidden />}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
