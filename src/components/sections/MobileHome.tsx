'use client';
// Mobile-only home page (< md). Desktop keeps HeroSection / howItWorks / whyus / Cta.
// The site logo lives in the shared Navbar and is intentionally not touched here.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  Globe2,
  Headphones,
  Home,
  MapPin,
  MoreHorizontal,
  Package,
  ShieldCheck,
  Tag,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { priceCards } from '@/components/sections/HeroSection';
import { useAuthStore } from '@/lib/store';

type PriceCard = {
  name: string;
  logo: string;
  logoW: number;
  logoH: number;
  showName?: boolean;
  price: string;
  save: string;
  accentFrom: string;
  accentTo: string;
};

const steps = [
  { n: '1', title: 'Get a Quote', desc: 'Enter your shipment details and compare rates.', icon: FileText, tint: 'bg-blue-50 text-blue-700' },
  { n: '2', title: 'Choose & Book', desc: 'Select the best option for your shipment.', icon: Package, tint: 'bg-orange-50 text-orange-500' },
  { n: '3', title: 'Ship & Track', desc: 'Print your label and track every step.', icon: MapPin, tint: 'bg-red-50 text-red-500' },
];

const features = [
  { icon: Zap, title: 'Instant Label Generation', desc: 'Book and download your label in seconds.' },
  { icon: Globe, title: 'Domestic & International', desc: 'Ship across Canada or around the world.' },
  { icon: Truck, title: 'Real-Time Tracking', desc: 'Track your shipment from a single dashboard.' },
  { icon: Tag, title: 'Transparent Pricing', desc: 'Compare carrier rates and see the total before you book.' },
];

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="text-center">
      <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#0f1a4a]">{title}</h2>
      <div className="mx-auto mt-2 h-[3px] w-9 rounded-full bg-[#FF6B00]" aria-hidden="true" />
      {sub && <p className="mt-3 text-[13px] leading-snug text-gray-600">{sub}</p>}
    </div>
  );
}

function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated } = useAuthStore();
  useEffect(() => setMounted(true), []);

  const tabs = [
    { href: '/', label: 'Home', icon: Home, active: true },
    { href: '/quote', label: 'Get Quote', icon: Calculator },
    { href: '/track', label: 'Track', icon: MapPin },
    { href: '/services', label: 'Services', icon: Package },
  ];

  const moreLinks = [
    { href: '/booking', label: 'Start Shipping' },
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact' },
    mounted && isAuthenticated
      ? { href: '/account/shipments', label: 'My Account' }
      : { href: '/auth/login', label: 'Sign In' },
    { href: '/privacy', label: 'Privacy' },
    { href: '/terms', label: 'Terms' },
  ];

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-[60]" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="absolute inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] rounded-2xl bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="More"
          >
            <div className="flex items-center justify-between px-3 pb-1 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">More</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Close" className="p-1 text-gray-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            {moreLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMoreOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-[15px] font-semibold text-gray-800 active:bg-gray-50"
              >
                {l.label}
                <ChevronRight className="h-4 w-4 text-gray-300" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-[55] border-t border-gray-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,26,74,0.08)]"
      >
        <ul className="mx-auto flex max-w-md items-stretch">
          {tabs.map(({ href, label, icon: Icon, active }) => (
            <li key={label} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
                  active ? 'text-[#FF6B00]' : 'text-[#1B2B6B]'
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          ))}
          <li className="flex-1">
            <button
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold text-[#1B2B6B]"
            >
              <MoreHorizontal className="h-6 w-6" strokeWidth={1.8} />
              More
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}

export default function MobileHome() {
  const cards = priceCards as PriceCard[];

  return (
    <div className="bg-[#f6f8fd]">
      {/* spacer for the fixed navbar (h-24) */}
      <div className="h-24 bg-white" />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden rounded-b-[28px] bg-[#0a2250] pb-6 pt-5 text-white sm:max-md:pt-3">
        <Image
          src="/images/hero.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[42%_center]"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,26,69,0.88)_0%,rgba(13,52,120,0.55)_38%,rgba(10,34,80,0.8)_75%,rgba(8,26,69,0.95)_100%)]"
          aria-hidden="true"
        />

        <div className="relative px-4">
          <p className="flex items-center gap-2 text-[14px] font-semibold">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
            Trusted Worldwide Since 2007
          </p>

          <h1 className="mt-3 max-w-[7.7em] text-[clamp(32px,9.4vw,40px)] font-extrabold leading-[1.08] tracking-tight sm:mt-2 sm:max-w-none sm:text-[28px]">
            Save Big on <span className="text-[#ff8a1f]">Shipping</span> with Top Carriers!
          </h1>

          <Link
            href="/quote"
            className="mt-4 flex h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#1d5fe0] text-[16px] font-bold shadow-lg shadow-black/25 active:bg-[#1a54c8] sm:w-auto sm:max-w-[320px]"
          >
            Ship Smarter, Save More!
            <ArrowRight className="h-5 w-5" />
          </Link>

          <ul className="mt-4 flex items-center justify-between gap-1 text-[11px] min-[360px]:text-[12.5px] font-semibold whitespace-nowrap sm:justify-start sm:gap-6">
            <li className="flex items-center gap-1 min-[360px]:gap-1.5"><Zap className="h-4 w-4 shrink-0 min-[360px]:h-5 min-[360px]:w-5" strokeWidth={1.8} />Low Rates</li>
            <li className="flex items-center gap-1 min-[360px]:gap-1.5"><Clock className="h-4 w-4 shrink-0 min-[360px]:h-5 min-[360px]:w-5" strokeWidth={1.8} />Fast Delivery</li>
            <li className="flex items-center gap-1 min-[360px]:gap-1.5"><ShieldCheck className="h-4 w-4 shrink-0 min-[360px]:h-5 min-[360px]:w-5" strokeWidth={1.8} />Secure &amp; Reliable</li>
          </ul>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            {cards.map((c) => {
              const dark = c.name === 'DHL';
              return (
                <Link
                  key={c.logo}
                  href="/quote"
                  aria-label={`${c.name || 'UPS'} illustrative example from $${c.price}, save ${c.save}, not a live quote`}
                  className="flex flex-col items-center rounded-xl bg-white px-1.5 pb-2 pt-2.5 text-center shadow-lg shadow-black/20"
                >
                  <div className="flex h-8 w-full items-center justify-center gap-1">
                    <img
                      src={c.logo}
                      alt=""
                      width={c.logoW}
                      height={c.logoH}
                      className="h-full w-auto max-w-full object-contain"
                      style={{ maxHeight: c.showName && c.name ? 26 : 28 }}
                    />
                    {c.showName && c.name && (
                      <span className="text-[8px] font-extrabold uppercase leading-[1.05] tracking-tight text-gray-900">
                        {c.name}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[11px] leading-none text-gray-500">from</span>
                  <span className="mt-0.5 text-[19px] font-extrabold leading-tight text-gray-900">${c.price}</span>
                  <span
                    className={`mt-1.5 w-full rounded-md py-1 text-[12px] font-extrabold leading-none ${
                      dark ? 'text-[#4a3000]' : 'text-white'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${c.accentFrom}, ${c.accentTo})` }}
                  >
                    Save {c.save}
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[11px] text-white/70">Illustrative example, not a live quote.</p>

          <ul className="mt-5 grid grid-cols-3 gap-2 text-[11.5px] font-semibold leading-tight">
            <li className="flex items-center gap-2"><Globe2 className="h-7 w-7 shrink-0" strokeWidth={1.5} />Fast Delivery Worldwide</li>
            <li className="flex items-center gap-2"><Package className="h-7 w-7 shrink-0" strokeWidth={1.5} />Serving 200+ Countries</li>
            <li className="flex items-center gap-2">
              <Headphones className="h-7 w-7 shrink-0" strokeWidth={1.5} />
              <span>Support<br /><span className="text-[11px] font-medium">Mon–Fri<br />9 AM – 6 PM</span></span>
            </li>
          </ul>
        </div>
      </section>

      {/* ── 3 steps ── */}
      <section className="px-3 pb-6 pt-8">
        <SectionTitle title="Shipping in 3 Simple Steps" sub="Get started in minutes and ship with confidence." />
        <ol className="mt-5 flex items-center gap-1">
          {steps.map(({ n, title, desc, icon: Icon, tint }, i) => (
            <li key={n} className="flex min-w-0 flex-1 items-center gap-1">
              <div className="relative flex h-full min-w-0 flex-1 flex-col items-center rounded-xl border border-gray-200 bg-white px-2 pb-3 pt-4 text-center shadow-sm">
                <span className="absolute -top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-blue-700 text-[12px] font-bold text-white">
                  {n}
                </span>
                <span className={`mb-2 mt-1 flex h-11 w-11 items-center justify-center rounded-full ${tint}`}>
                  <Icon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <h3 className="text-[13px] font-bold leading-tight text-gray-900">{title}</h3>
                <p className="mt-1 text-[10.5px] leading-snug text-gray-600">{desc}</p>
              </div>
              {i < steps.length - 1 && <ChevronRight className="h-4 w-4 shrink-0 text-[#1B2B6B]" aria-hidden="true" />}
            </li>
          ))}
        </ol>
      </section>

      {/* ── Why us ── */}
      <section className="bg-white px-3 pb-8 pt-7">
        <SectionTitle title="Smarter Shipping. Better Experience." />
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2c4bb8] to-[#0f1a4a] text-white">
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <h3 className="text-[13px] font-bold leading-tight text-gray-900">{title}</h3>
                <p className="mt-1 text-[11px] leading-snug text-gray-600">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-3 pb-5 pt-1">
        <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#102f79_0%,#13439a_60%,#0f2f78_100%)] px-4 pb-5 pt-5 text-white">
          <div className="relative z-[1] max-w-[62%]">
            <h2 className="text-[24px] font-extrabold leading-[1.1]">Ready to Save on Shipping?</h2>
            <p className="mt-1.5 text-[13px] text-white/85">Join thousands of smart shippers today.</p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/quote"
                className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#ff7a1a] text-[15px] font-bold active:bg-[#e86a0f]"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="flex h-11 items-center justify-center gap-2 rounded-lg border border-white/80 text-[15px] font-semibold active:bg-white/10"
              >
                <MapPin className="h-4 w-4" /> Track a Shipment
              </Link>
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-2 -right-3 h-[170px] w-[170px]" aria-hidden="true">
            <Image src="/images/cta3.webp" alt="" fill sizes="170px" className="object-contain object-right-bottom" />
          </div>
        </div>
      </section>

      <BottomNav />
    </div>
  );
}
