'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuthStore } from '@/lib/store';
import { useT, type I18nKey } from '@/lib/i18n';

const SUB_TABS: { href: string; label: string; key: I18nKey }[] = [
  { href: '/account/payment',   label: 'Account / Payment', key: 'tabPayment' },
  { href: '/account/addresses', label: 'Address Book', key: 'tabAddresses' },
  { href: '/account/invoices',  label: 'Invoices', key: 'tabInvoices' },
  { href: '/account/stores',    label: 'Stores', key: 'tabStores' },
  { href: '/account/carriers',  label: 'Carriers', key: 'tabCarriers' },
  { href: '/account/products',  label: 'Products', key: 'tabProducts' },
  { href: '/account/packages',  label: 'Packages', key: 'tabPackages' },
  { href: '/account/quotes',    label: 'Saved Quotes', key: 'tabQuotes' },
  { href: '/account/tickets',   label: 'Tickets', key: 'tabTickets' },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, fetchMe } = useAuthStore();
  const t = useT();

  const isMyAccount = !pathname.startsWith('/account/shipments');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    fetchMe();
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-[#f5f6f8] flex flex-col pt-20">
      {/* Navbar auto-shows AuthNavbar since user is logged in */}
      <Navbar />

      {/* Sub-nav — only for My Account pages, not History & Tracking */}
      {isMyAccount && (
        <div className="bg-white border-b border-gray-200 sticky top-20 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex overflow-x-auto -mb-px">
              {SUB_TABS.map(({ href, key }) => {
                const active = pathname === href || (href === '/account/payment' && pathname === '/account');
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex-shrink-0 px-4 py-3 text-[13px] font-medium whitespace-nowrap border-b-2 transition-colors ${
                      active
                        ? 'text-[#1B2B6B] font-semibold border-[#1B2B6B]'
                        : 'text-gray-500 border-transparent hover:text-[#1B2B6B] hover:border-gray-300'
                    }`}
                  >
                    {t(key)}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
