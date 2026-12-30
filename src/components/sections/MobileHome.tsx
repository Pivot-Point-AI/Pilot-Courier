'use client';
// Mobile-only home page (< md). Desktop keeps HeroSection / howItWorks / whyus / Cta.
// The site logo lives in the shared Navbar and is intentionally not touched here.
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { heroImage } from '@/lib/hero-image';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  ChevronRight,
  Clock,
  Globe,
  Headphones,
  Home,
  MapPin,
  MessageSquareQuote,
  MoreHorizontal,
  Package,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CARRIERS, LIVE_SUPPORT_HOURS, priceCards } from '@/components/sections/HeroSection';
import { STEPS, StepsHeading } from '@/components/sections/howItWorks';
import StepArt from '@/components/sections/StepArt';
import { FEATURES } from '@/components/sections/whyus';
import { useAuthStore } from '@/lib/store';

type PriceCard = {
  name: string;
  logo: string;
  logoW: number;
  logoH: number;
  showName?: boolean;
  price: string;
  original: string;
  priceColor: string;
};

// Two-tone line icons for the "Smarter shipping" cards, keyed by FEATURES id.
const FEATURE_ART: Record<string, React.ReactNode> = {
  label: (
    <>
      <path d="M9 12V4h14v8M8 24H6a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-2M24 16.5h.01" />
      <path d="M8.5 20h15v9h-15zM12 23.5h8M12 26h5" stroke="#ff7a1a" />
    </>
  ),
  world: (
    <>
      <circle cx="16" cy="16" r="13" />
      <ellipse cx="16" cy="16" rx="6" ry="13" />
      <path d="M3 16h26M5 9.5h22M5 22.5h22" />
    </>
  ),
  track: (
    <>
      <path d="M11 22C6 16.5 3 13 3 9.5a8 8 0 0 1 16 0c0 3.5-3 7-8 12.5z" />
      <circle cx="11" cy="9.5" r="2.5" />
      <path d="M14 28h11a3.5 3.5 0 0 0 0-8h-3" stroke="#ff7a1a" strokeDasharray="3 3.5" />
      <circle cx="10.5" cy="28" r="1.5" stroke="#ff7a1a" />
    </>
  ),
  price: (
    <>
      <path d="M17 4h9a2.5 2.5 0 0 1 2.5 2.5V15a3 3 0 0 1-.9 2.1L16.6 28a3 3 0 0 1-4.2 0L4 19.6a3 3 0 0 1 0-4.2L14.9 4.9A3 3 0 0 1 17 4z" />
      <circle cx="22.5" cy="10" r="2" fill="#ff7a1a" stroke="none" />
    </>
  ),
};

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
      <section className="relative overflow-hidden bg-[#eef4fc] pb-5">
        {/* Deep blue that runs straight into the photo's own sky. Landscape phones: photo on the right, text on the left. */}
        <div className="relative overflow-hidden bg-[linear-gradient(180deg,#0a2a6e_0%,#0b4aa6_42%,#141d3d_88%)] pb-6 text-white sm:min-h-[34vw] sm:bg-[linear-gradient(180deg,#0a2a6e_0%,#0b4aa6_100%)] sm:pb-14">
          <div className="relative z-[1] px-5 pt-3.5">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.04em] text-[#b9dcff]">
              <ShieldCheck className="h-[18px] w-[18px] text-[#ffb25c]" aria-hidden="true" />
              Trusted Worldwide Since 2007
            </p>
            <h1 className="mt-2 whitespace-nowrap text-[min(7vw,38px)] font-extrabold leading-[1.14] tracking-tight sm:text-[3.4vw]">
              <span className="block">Compare Discounted</span>{' '}
              <span className="block">Courier Rates <span className="text-[#ffa240]">from Canada</span></span>{' '}
              <span className="sr-only">— </span>
              <span className="mt-[0.45em] flex items-center gap-[0.6em] text-[0.62em] font-semibold tracking-normal text-[#dcecff]">
                <span className="h-[3px] w-7 shrink-0 rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ffae4d]" aria-hidden="true" />
                Domestic, USA &amp; Worldwide
              </span>
            </h1>
            <span className="mt-3.5 block h-px w-full max-w-[340px] bg-gradient-to-r from-white/35 to-white/0" aria-hidden="true" />
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6FF3EA] text-[#0b2f7a] shadow-[0_0_16px_rgba(95,240,230,0.45)]" aria-hidden="true">
                <Clock className="h-[22px] w-[22px]" strokeWidth={2.3} />
              </span>
              <p className="min-w-0 text-[12.5px] font-medium leading-[1.3] text-white/90">
                <span className="block text-[17px] font-bold leading-tight tracking-[-0.01em] text-[#6FF3EA] [text-shadow:0_0_16px_rgba(95,240,230,0.4)]">Ship online 24/7</span>
                <span className="mt-0.5 block [text-wrap:balance]">Book FedEx, DHL, UPS, etc. anytime, anywhere.</span>
              </p>
            </div>
          </div>
          <div
            className="relative -mt-3 h-[60vw] [mask-image:linear-gradient(to_bottom,transparent_0%,#000_24%,#000_94%,transparent_100%)] sm:absolute sm:inset-y-0 sm:right-0 sm:m-0 sm:h-auto sm:w-[58%] sm:[mask-image:linear-gradient(to_right,transparent_0%,#000_32%)]"
            aria-hidden="true"
          >
            <Image
              {...heroImage}
              placeholder="empty" // no blurred preview on phones
              alt=""
              fill
              priority
              className="object-cover object-[85%_center]"
            />
          </div>
        </div>

        {/* One price panel, lifted over the empty ground at the bottom of the photo */}
        <ul className="relative z-[1] mx-3 -mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-[#dfe7f3] shadow-[0_12px_32px_-8px_rgba(11,36,89,0.35)] ring-1 ring-[#0b2459]/5 sm:mx-4 sm:-mt-9">
          {cards.map((c) => (
            <li key={c.logo} className="list-none bg-white">
              <Link
                href="/quote"
                aria-label={`${c.name || 'UPS'}: original price $${c.original}, our price $${c.price}`}
                className="flex h-full flex-col items-center px-2 pb-3 pt-3.5 text-center active:bg-[#f3f7fd]"
              >
                <span className="flex h-6 w-full items-center justify-center gap-1">
                  <img
                    src={c.logo}
                    alt=""
                    width={c.logoW}
                    height={c.logoH}
                    className={`h-auto w-auto min-w-0 object-contain ${c.logoW / c.logoH > 3 ? 'max-h-5 max-w-[84px]' : 'max-h-6 max-w-full'}`}
                  />
                  {c.showName && c.name && (
                    <span className="text-left text-[8.5px] font-extrabold uppercase leading-[1.1] tracking-tight text-gray-900">{c.name}</span>
                  )}
                </span>
                <span className="mt-2.5 text-[11px] leading-[15px] text-[#5b6785]">
                  Original price <s className="block tabular-nums sm:inline">${c.original}</s>
                </span>
                <span className="mt-1.5 text-[11px] font-semibold leading-[14px] text-[#0b2459]">Our price</span>
                <span className="text-[20px] font-extrabold leading-6 tracking-tight tabular-nums text-[#0b2459]">${c.price}</span>
              </Link>
            </li>
          ))}
        </ul>

      </section>

      {/* ── Introduction and the three things visitors come to do ── */}
      <section className="bg-white px-4 pb-5 pt-6">
        <p className="mx-auto max-w-xl text-center text-[15px] leading-[1.6] text-[#1f2a52] [text-wrap:balance]">
          Pilot Courier helps you compare FedEx, UPS, DHL and Purolator rates in one place, so you can ship smarter and save on trusted, global carriers.
        </p>
        <div className="mx-auto mt-5 max-w-xl">
          <Link href="/quote" className="flex items-center gap-3 rounded-xl bg-[#0b55c4] px-4 py-3 text-white active:bg-[#0a47a4]">
            <MessageSquareQuote className="h-8 w-8 shrink-0" strokeWidth={1.7} aria-hidden="true" />
            <span className="h-10 w-px shrink-0 bg-white/60" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-snug tracking-tight">Get a quote</span>
              <span className="block text-[13px] leading-snug">Compare carrier rates and save today</span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
          </Link>
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5">
            {[
              { href: '/how-it-works', Icon: Package, label: 'How it works', text: 'See how to book and print your label' },
              { href: '/track', Icon: MapPin, label: 'Track your shipment', text: 'Follow your parcel until delivery' },
            ].map(({ href, Icon, label, text }) => (
              <li key={href}>
                <Link href={href} className="flex h-full items-start gap-2 rounded-xl border border-[#c5d3ea] bg-white px-2.5 py-3 active:bg-[#f3f7fd]">
                  <Icon className="h-6 w-6 shrink-0 text-[#1048b8]" strokeWidth={1.7} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold leading-tight tracking-tight text-[#0f1a4a]">{label}</span>
                    <span className="mt-1 block text-xs leading-snug text-[#3c4768]">{text}</span>
                  </span>
                  <ChevronRight className="-mr-1.5 h-4 w-4 shrink-0 self-center text-[#0f1a4a] max-[359px]:hidden" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Navy bar ── */}
      <section className="bg-[#0b2459] px-4 pb-4 pt-3 text-white">
        <ul className="mx-auto grid max-w-xl grid-cols-2 gap-x-4 text-sm font-semibold leading-tight">
          <li className="flex items-center gap-3 border-b border-white/35 pb-3 pl-1">
            <Globe className="h-7 w-7 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Fast delivery worldwide</span>
          </li>
          <li className="mb-3 flex items-center gap-3 border-l border-white/35 pl-4">
            <Package className="h-7 w-7 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Serving 220+ countries and territories</span>
          </li>
          <li className="col-span-2 flex items-center gap-3 pl-1 pt-3">
            <Headphones className="h-7 w-7 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>Live support<span className="mt-0.5 block text-[13px] font-normal">{LIVE_SUPPORT_HOURS}</span></span>
          </li>
        </ul>
        <Link href="/quote" className="mx-auto mt-3.5 flex h-12 max-w-xl items-center justify-center gap-3 rounded-xl bg-[#ff7a1a] text-[17px] font-bold active:bg-[#e86a0f]">
          Ship smarter, save more <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </section>

      {/* ── Carriers ── */}
      <section className="bg-white px-4 pt-4">
        <p className="flex items-center justify-center gap-3 text-center text-[11px] font-bold uppercase tracking-[0.1em] text-[#3c4768]">
          <span className="h-px max-w-10 flex-1 bg-[#7fa6dc]" aria-hidden="true" />
          <span className="whitespace-nowrap">Trusted by leading carriers</span>
          <span className="h-px max-w-10 flex-1 bg-[#7fa6dc]" aria-hidden="true" />
        </p>
        <ul className="mx-auto mt-3 grid max-w-sm grid-cols-2 items-center gap-x-6 gap-y-3">
          {CARRIERS.map(({ name, logo, logoW, logoH }) => (
            <li key={name} className="flex justify-center">
              <img src={logo} alt={name} width={logoW} height={logoH} className={`w-auto max-w-full object-contain ${name === 'UPS' ? 'h-12' : 'h-7'}`} />
            </li>
          ))}
        </ul>
      </section>

      {/* ── 3 steps ── */}
      <section className="bg-white px-4 pb-7 pt-8">
        <div className="text-center">
          <StepsHeading className="text-[min(7vw,30px)]" />
          <p className="mt-3 text-sm text-gray-700 [text-wrap:balance]">Get carrier rates in minutes and ship with confidence.</p>
        </div>
        <ol className="mx-auto mt-5 max-w-md">
          {STEPS.map(({ step, title, desc }, i) => (
            <li key={step} className="relative flex items-start gap-3 pb-5 last:pb-0 min-[375px]:gap-4">
              {i < STEPS.length - 1 && (
                <span className="absolute bottom-0 left-[14px] top-10 border-l-[3px] border-dotted border-[#1048b8]" aria-hidden="true" />
              )}
              <span className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-extrabold text-white ${step === '2' ? 'bg-[#ff7a1a]' : 'bg-[#1048b8]'}`}>{step}</span>
              <StepArt step={step} phone className="h-auto w-[36%] max-w-[150px] shrink-0" />
              <div className="min-w-0 flex-1 pt-1.5">
                <h3 className="text-lg font-extrabold leading-tight tracking-tight text-[#0f1a4a]">{title}</h3>
                <p className="mt-1 text-sm leading-snug text-gray-700">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Why us ── */}
      <section className="bg-white px-2 pb-3">
        <div className="rounded-2xl bg-[#deebfd] px-2.5 pb-3 pt-5">
          <h2 className="whitespace-nowrap text-center text-[min(5vw,24px)] font-extrabold leading-tight tracking-tight text-[#0f1a4a]">Smarter shipping. Better experience.</h2>
          <ul className="mx-auto mt-4 grid max-w-xl grid-cols-2 gap-2.5">
            {FEATURES.map(({ id, title, desc, short }) => (
              <li key={id} className="flex items-start gap-2.5 rounded-xl bg-white p-3 shadow-md shadow-blue-900/5 max-[374px]:flex-col">
                <svg viewBox="0 0 32 32" fill="none" stroke="#1048b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-9 w-9 shrink-0" aria-hidden="true">
                  {FEATURE_ART[id]}
                </svg>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-tight tracking-tight text-[#0f1a4a]">{title}</h3>
                  <p className="mt-1 text-xs leading-snug text-gray-700">{short ?? desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BottomNav />
    </div>
  );
}

/** Phone version of the "Ready to Save on Shipping?" panel. Placed by HomeClient after the shared sections. */
export function MobileCta() {
  return (
      <section className="px-3 pb-5 pt-5">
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
  );
}
