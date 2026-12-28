// components/sections/HeroSection.tsx
'use client';
import Image from 'next/image';
import Link from 'next/link';
import Globe from '@/components/sections/Globe';
import {
  Clock,
  Headphones,
  Globe2,
  Package,
  ArrowRight,
} from 'lucide-react';

export const priceCards = [
  {
    name: 'FedEx',
    logo: '/carriers/fedex.svg',
    logoW: 233, logoH: 64,
    className: 'h-7 w-auto',
    original: '110.00',
    price: '30.80',
    save: '72%',
    accentFrom: '#6d28d9',
    accentTo: '#4d148c',
    priceColor: '#4d148c',
  },
  {
    name: '',
    logo: '/carriers/ups.svg',
    logoW: 120, logoH: 60,
    className: 'h-10 w-auto',
    showName: true,
    original: '120.00',
    price: '38.40',
    save: '68%',
    accentFrom: '#4a3418',
    accentTo: '#2a1c0a',
    priceColor: '#2a1c0a',
  },
  {
    name: 'DHL',
    logo: '/carriers/dhl.svg',
    logoW: 196, logoH: 43,
    className: 'h-7 w-auto',
    original: '100.00',
    price: '30.00',
    save: '70%',
    accentFrom: '#f6c744',
    accentTo: '#d99a00',
    priceColor: '#c98c00',
  },
  {
    name: 'Purolator',
    logo: '/carriers/purolator.svg',
    logoW: 260, logoH: 45,
    className: 'h-7 w-auto',
    original: '95.00',
    price: '33.25',
    save: '65%',
    accentFrom: '#2e56c7',
    accentTo: '#1e3a8a',
    priceColor: '#1e3a8a',
  },
  {
    name: 'Canada Post',
    logo: '/carriers/canadapost.svg',
    logoW: 99, logoH: 98,
    className: 'h-8 w-auto',
    showName: true,
    original: '85.00',
    price: '23.80',
    save: '72%',
    accentFrom: '#e6394f',
    accentTo: '#c0102a',
    priceColor: '#c0102a',
    logoColor: '#d0202f',
  },
  {
    name: 'USPS',
    logo: '/carriers/usps.svg',
    logoW: 390, logoH: 47,
    className: 'h-7 w-auto',
    original: '90.00',
    price: '30.60',
    save: '66%',
    accentFrom: '#1c2f66',
    accentTo: '#0f1a4a',
    priceColor: '#0f1a4a',
  },
];

function QuoteButton({ className = '' }) {
  return (
    <Link
      href="/quote"
      className={`items-center justify-center gap-2 rounded-xl bg-[#ff7a1a] hover:bg-[#f06a0a] transition-colors text-white font-bold px-6 py-3 text-base shrink-0 shadow-lg shadow-black/25 ${className}`}
    >
      Ship Smarter, Save More! <ArrowRight className="w-5 h-5" />
    </Link>
  );
}

// "Ship online 24/7" badge with a soft orange glow that slowly brightens and dims (steady with reduced motion)
export function ShipOnlineBadge({ className = '' }) {
  return (
    <div className={className}>
      {/* Wide, faint halo that breathes slowly, plus a tight steady one that keeps the edge crisp */}
      <span className="absolute -inset-3 rounded-full bg-gradient-to-r from-[#ff7a1a] via-[#ffb347] to-[#ff7a1a] opacity-60 blur-xl motion-safe:animate-[pulse_3.6s_ease-in-out_infinite]" aria-hidden="true" />
      <span className="absolute -inset-[3px] rounded-full bg-[#ff9a3c] opacity-60 blur-[5px]" aria-hidden="true" />
      {/* 1.5px gradient rim */}
      <span className="absolute -inset-[1.5px] rounded-full bg-gradient-to-r from-[#ff7a1a] via-[#ffe0b0] to-[#ff7a1a]" aria-hidden="true" />
      <p className="relative flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-[#143a86] to-[#081c49] py-2 pl-2 pr-5 text-white min-[1800px]:gap-3.5 min-[1800px]:py-2.5 min-[1800px]:pl-2.5 min-[1800px]:pr-7">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff9a3c] to-[#f26a0a] shadow-[0_0_12px_rgba(255,154,60,0.8)] min-[1800px]:h-11 min-[1800px]:w-11" aria-hidden="true">
          <Clock className="h-5 w-5 min-[1800px]:h-7 min-[1800px]:w-7" strokeWidth={2.2} />
        </span>
        <span className="text-[11.5px] leading-snug md:whitespace-nowrap md:text-[13px] xl:text-[15px] min-[1800px]:text-lg">
          <span className="block text-[14px] font-bold text-[#ffc27a] md:inline md:text-[1.1em]">Ship online 24/7.</span>{' '}
          Book FedEx, DHL, UPS, etc. anytime, anywhere.
        </span>
      </p>
    </div>
  );
}

export default function HeroSection() {
  return (
    <>
      {/* mt-24 clears the navbar. The photo and the price cards sit side by side on lg+ (cards in a --cards wide column) and
          stacked on tablets, so the cards never cover the truck or boxes. */}
      <section className="relative overflow-hidden bg-[#0b2459] mt-24 [--cards:178px] min-[1800px]:[--cards:224px]">
        {/* The whole photo is always shown: on lg+ it fits the hero's height and ends at the price cards, so the boxes and
            the sky above the plane are never cropped. The hero is at most as tall as the photo is at full width. */}
        <div className="relative overflow-hidden bg-[#0b2459] h-[56.28vw] lg:h-[max(510px,min(0.5628*(100vw_-_var(--cards)),100svh_-_96px))]">
          <div className="absolute inset-0 lg:left-auto lg:right-[var(--cards)] lg:aspect-[1672/941]" aria-hidden="true">
            {/* Wide screens: a sharp mirrored piece of the skyline and water continues the photo to the left screen edge */}
            <div className="absolute inset-y-0 right-full hidden w-[max(26%,100vw_-_var(--cards)_-_100%)] bg-[url('/images/hero-port-sunset-edge.webp')] bg-[length:100%_100%] lg:block" />
            {/* Under the price cards: a sharp mirror image, so the container stack carries on without a seam */}
            <div className="absolute inset-y-0 left-full hidden w-full -scale-x-100 lg:block">
              <Image src="/images/hero-port-sunset.webp" alt="" fill sizes="(min-width: 768px) 100vw, (min-width: 640px) 62vw, 100vw" className="object-cover" />
            </div>
            <Image src="/images/hero-port-sunset.webp" alt="" fill sizes="(min-width: 768px) 100vw, (min-width: 640px) 62vw, 100vw" className="object-cover" priority />
          </div>
          {/* Soft light behind the heading only, so navy text stays readable on the darker sky */}
          <div className="absolute left-0 top-0 h-[72%] w-[46%] bg-[radial-gradient(ellipse_at_28%_36%,rgba(255,255,255,0.82)_0%,rgba(255,255,255,0.6)_35%,rgba(255,255,255,0)_70%)]" aria-hidden="true" />

          {/* Same frame as the photo, centred over the plane (47% across), in the clear sky above it */}
          <div className="absolute inset-0 lg:left-auto lg:right-[var(--cards)] lg:aspect-[1672/941]">
            <p className="absolute left-[47%] top-[3.2%] flex -translate-x-1/2 items-center gap-3 whitespace-nowrap text-[11px] font-semibold uppercase leading-6 tracking-[0.12em] text-[#B4F5F1] [text-shadow:0_1px_2px_rgba(11,21,64,0.6),0_0_12px_rgba(11,21,64,0.4)] lg:text-xs xl:text-[15px] xl:tracking-[0.16em] min-[1800px]:text-lg">
              <span className="hidden h-px w-8 bg-gradient-to-r from-transparent to-[#B4F5F1] xl:block xl:w-10" aria-hidden="true" />
              Trusted Worldwide Since 2007
              <span className="hidden h-px w-8 bg-gradient-to-l from-transparent to-[#B4F5F1] xl:block xl:w-10" aria-hidden="true" />
            </p>
          </div>

          {/* On the empty ground at the bottom left, clear of the truck and boxes */}
          <ShipOnlineBadge className="absolute bottom-4 left-6 z-[1] lg:bottom-6 lg:left-[4vw] min-[1800px]:bottom-9" />

          {/* Glass globe: dotted continents, shipping routes out of Toronto and an orbiting plane */}
          <div className="absolute top-[7%] lg:top-[5%] right-[10%] lg:right-[calc(var(--cards)_+_56px)] xl:right-[calc(var(--cards)_+_84px)] w-[150px] h-[150px] lg:w-[185px] lg:h-[185px] xl:w-[250px] xl:h-[250px] 2xl:w-[260px] 2xl:h-[260px] min-[1800px]:w-[310px] min-[1800px]:h-[310px]">
            <Globe className="absolute inset-0 pointer-events-none" />
          </div>
        </div>

        <div className="absolute inset-x-0 top-7 pointer-events-none lg:top-8">
          {/* Left edge and text size follow the screen width, so the heading stays clear of the plane's wing */}
          <div className="px-6 lg:px-[4vw]">
            <h1 className="mb-6 text-[30px] lg:text-[2.65vw] xl:text-[3.05vw] font-extrabold leading-[1.1] tracking-tight text-[#0b1540]">
              <span className="block">Save Big on</span>
              <span className="block">Shipping with</span>
              <span className="block">
                <span className="relative inline-block text-[#1f45c4]">
                  Top Carriers!
                  <svg className="absolute right-0 -bottom-2 xl:-bottom-3 w-[68%] h-2.5 xl:h-3.5 text-[#ff8a00]" viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" aria-hidden="true">
                    <path d="M3 11C55 3 130 1 197 5" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </span>
              </span>
            </h1>
            <QuoteButton className="inline-flex pointer-events-auto lg:hidden" />
          </div>
        </div>

        {/* Price cards: straight on the picture on lg+ (kept low, where they hide the mirrored boxes), on the navy bar on tablets */}
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-[var(--cards)]">
          <ul className="grid h-full grid-cols-3 gap-2.5 p-4 lg:flex lg:flex-col lg:justify-end lg:gap-1.5 lg:px-3.5 lg:pt-0 lg:pb-3 lg:[@media(min-height:720px)]:gap-2">
            {priceCards.map((c) => (
              <li key={c.logo} className="list-none">
                <Link
                  href="/quote"
                  className="flex h-full flex-col items-center rounded-xl bg-white px-2.5 py-1.5 text-center shadow-lg shadow-[#0b1540]/25 hover:-translate-y-1 transition-transform motion-reduce:transform-none"
                >
                  <span className="flex h-6 min-[1800px]:h-8 w-full items-center justify-center gap-1.5">
                    <img src={c.logo} alt={c.name || 'UPS'} width={c.logoW} height={c.logoH} className={`${c.className} max-h-6 min-w-0 max-w-[115px] min-[1800px]:max-h-8 min-[1800px]:max-w-[145px] object-contain`} />
                    {c.showName && c.name && (
                      <span className="text-[11px] font-extrabold uppercase leading-tight text-left text-gray-900" aria-hidden="true">
                        {c.name}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 flex w-full items-center justify-between text-[11px] min-[1800px]:text-[13px] leading-[14px] min-[1800px]:leading-[18px] text-gray-600">
                    <span className="whitespace-nowrap">Original price</span>
                    <s className="tabular-nums">${c.original}</s>
                  </span>
                  <span className="flex w-full items-baseline justify-between">
                    <span className="whitespace-nowrap text-xs min-[1800px]:text-sm font-semibold text-[#0f1a4a]">Our price</span>
                    <span className="text-lg min-[1800px]:text-[22px] font-extrabold !leading-5 tracking-tight tabular-nums" style={{ color: c.priceColor }}>${c.price}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#0b2459]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row items-center justify-between gap-5">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-white">
            <span className="inline-flex items-center gap-3 text-sm font-semibold leading-tight">
              <Globe2 className="w-9 h-9 shrink-0" strokeWidth={1.4} />
              <span>Fast Delivery<br />Worldwide</span>
            </span>
            <span className="hidden lg:block w-px h-9 bg-white/25" />
            <span className="inline-flex items-center gap-3 text-sm font-semibold leading-tight">
              <Package className="w-9 h-9 shrink-0" strokeWidth={1.4} />
              <span>Serving 200+<br />Countries</span>
            </span>
            <span className="hidden lg:block w-px h-9 bg-white/25" />
            <span className="inline-flex items-center gap-3 text-sm font-semibold leading-tight">
              <Headphones className="w-9 h-9 shrink-0" strokeWidth={1.4} />
              Support Mon–Fri, 9 AM – 6 PM
            </span>
          </div>
          <QuoteButton className="hidden lg:inline-flex" />
        </div>
      </section>

      <section className="bg-white py-6 md:py-7 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-center gap-4 mb-5">
            <span className="hidden sm:block h-px w-24 lg:w-40 bg-gradient-to-r from-transparent to-blue-200" />
            <p className="text-center text-xs font-semibold tracking-[0.1em] uppercase text-gray-600 leading-[1.4]">
              Trusted by Shippers. Powered by Leading Carriers.
            </p>
            <span className="hidden sm:block h-px w-24 lg:w-40 bg-gradient-to-l from-transparent to-blue-200" />
          </div>
          <ul className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {[
              { name: 'UPS', logo: '/carriers/ups.svg', className: 'h-12 w-auto', logoW: 120, logoH: 60 },
              { name: 'FedEx', logo: '/carriers/fedex.svg', className: 'h-9 w-auto', logoW: 233, logoH: 64 },
              { name: 'DHL', logo: '/carriers/dhl.svg', className: 'h-9 w-auto', logoW: 196, logoH: 43 },
              { name: 'Purolator', logo: '/carriers/purolator.svg', className: 'h-9 w-auto', logoW: 260, logoH: 45 },
            ].map(({ name, logo, className, logoW, logoH }) => (
              <li key={name} className="flex items-center justify-center list-none">
                <img src={logo} alt={name} width={logoW} height={logoH} className={`${className} object-contain block`} />
              </li>
            ))}
            <li className="list-none rounded-lg bg-blue-50 px-4 py-2 text-blue-700 text-sm font-medium shadow-sm">and more...</li>
          </ul>
        </div>
      </section>
    </>
  );
}
