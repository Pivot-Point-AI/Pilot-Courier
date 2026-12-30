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
import { LINK_CARDS, priceCards } from '@/components/sections/HeroSection';
import { HOME_INTRO, HOME_LINKS } from '@/components/sections/HomeSections';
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

const steps = [
  { n: '1', title: 'Get a Quote', desc: 'Enter your shipment details and compare rates.', icon: FileText },
  { n: '2', title: 'Choose & Book', desc: 'Select the best option for your shipment.', icon: Package },
  { n: '3', title: 'Ship & Track', desc: 'Print your label and track every step.', icon: MapPin },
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
      <section className="relative overflow-hidden bg-[#eef4fc]">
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

        <div className="mt-5 bg-gradient-to-b from-[#12357c] to-[#0a1f4e] text-white">
          <ul className="flex items-center justify-center divide-x divide-white/25 whitespace-nowrap px-2 py-3 text-[10px] font-semibold leading-snug text-white min-[360px]:text-[11.5px]">
            <li className="flex items-center gap-1.5 pr-2.5 min-[360px]:gap-2 min-[360px]:pr-3">
              <Globe2 className="h-6 w-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span>Fast Delivery Worldwide<br />Serving 220+ countries<br />and territories</span>
            </li>
            <li className="flex items-center gap-1.5 pl-2.5 min-[360px]:gap-2 min-[360px]:pl-3">
              <Headphones className="h-6 w-6 shrink-0" strokeWidth={1.6} aria-hidden="true" />
              <span>Live support: Mon–Fri,<br />9 AM – 6 PM</span>
            </li>
          </ul>
        </div>
      </section>

      {/* ── Introduction and the three things visitors come to do ── */}
      <section className="bg-white px-4 pb-7 pt-6">
        <p className="mx-auto max-w-xl text-center text-[15px] leading-[1.65] text-[#33406f] [text-wrap:pretty]">{HOME_INTRO}</p>
        <ul className="mx-auto mt-5 max-w-xl divide-y divide-[#e6ecf7] overflow-hidden rounded-2xl border border-[#dde5f3] shadow-[0_4px_16px_-6px_rgba(11,36,89,0.15)]">
          {HOME_LINKS.map(({ href, label }) => {
            const { Icon, text } = LINK_CARDS[href as keyof typeof LINK_CARDS];
            return (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3.5 px-4 py-3 active:bg-[#f3f7fd]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8effd] text-[#1d4ed8]" aria-hidden="true">
                    <Icon className="h-5 w-5" strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold leading-snug text-[#0f1a4a]">{label}</span>
                    <span className="block text-[13px] leading-snug text-[#56617f]">{text}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#8b97b5]" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── 3 steps ── */}
      <section className="px-3 pb-5 pt-6">
        <SectionTitle title="Shipping in 3 Simple Steps" sub="Get started in minutes and ship with confidence." />
        {/* Equal columns and heights; the arrows sit in the gaps so they never push a card out of line */}
        <ol className="mt-6 grid grid-cols-3 gap-3.5">
          {steps.map(({ n, title, desc, icon: Icon }, i) => (
            <li
              key={n}
              className="relative flex flex-col items-center rounded-xl bg-white px-1 pb-2.5 pt-4 text-center shadow-[0_8px_24px_-8px_rgba(11,36,89,0.22)] ring-1 ring-[#0b2459]/5"
            >
              <span className="absolute -top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#ff7a1a] text-[11px] font-bold text-white ring-[3px] ring-[#f6f8fd]">
                {n}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#0b4aa6] to-[#0a2a6e] text-white">
                <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <h3 className="mt-1.5 flex min-h-[32px] items-center text-[13px] font-bold leading-4 min-[375px]:min-h-0 text-[#0b2459] [text-wrap:balance]">{title}</h3>
              <p className="mt-1 text-[11px] leading-[14px] text-[#5b6785] [text-wrap:balance]">{desc}</p>
              {i < steps.length - 1 && (
                <ChevronRight className="absolute -right-[15px] top-1/2 h-4 w-4 -translate-y-1/2 text-[#ff7a1a]" strokeWidth={2.6} aria-hidden="true" />
              )}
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
