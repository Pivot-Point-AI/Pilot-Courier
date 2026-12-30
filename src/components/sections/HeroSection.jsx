// components/sections/HeroSection.tsx
'use client';
import Image from 'next/image';
import Link from 'next/link';
import { heroImage } from '@/lib/hero-image';
import Globe from '@/components/sections/Globe';
import { HOME_INTRO, HOME_LINKS } from '@/components/sections/HomeSections';
import {
  Clock,
  Headphones,
  Globe2,
  Package,
  ArrowRight,
  ChevronRight,
  Calculator,
  ListChecks,
  MapPin,
} from 'lucide-react';

// Icon and one-line explanation for each HOME_LINKS card
export const LINK_CARDS = {
  '/quote': { Icon: Calculator, text: 'Compare courier rates in one place' },
  '/how-it-works': { Icon: ListChecks, text: 'See how to book and print your label' },
  '/track': { Icon: MapPin, text: 'Follow your parcel until delivery' },
};

export const priceCards = [
  {
    name: 'FedEx',
    logo: '/carriers/fedex.svg',
    logoW: 233, logoH: 64,
    className: 'h-7 w-auto',
    original: '110.00',
    price: '30.80',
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

// "Ship online 24/7" message: a clock and a softly glowing title in a deeper shade of the tagline's aqua, a hairline divider,
// then white text. No background. One row; phones have their own version in MobileHome.
function ShipOnlineText({ className = '' }) {
  return (
    <p className={`flex items-center gap-x-2.5 text-[11px] leading-none text-white lg:text-xs xl:gap-x-4 xl:text-base min-[1800px]:gap-x-5 min-[1800px]:text-xl ${className}`}>
      <span className="inline-flex items-center gap-[0.4em] text-[1.2em] font-bold tracking-[-0.01em] text-[#6FF3EA] [text-shadow:0_0_16px_rgba(95,240,230,0.4)] xl:text-[1.3em]">
        <span className="hidden h-[1.25em] w-[1.25em] shrink-0 items-center justify-center rounded-full bg-[#6FF3EA] text-[#0b2f7a] shadow-[0_0_12px_rgba(95,240,230,0.35)] lg:flex" aria-hidden="true">
          <Clock className="h-[0.9em] w-[0.9em]" strokeWidth={2.6} />
        </span>
        Ship online 24/7
      </span>
      <span className="h-[1.5em] w-px bg-gradient-to-b from-white/0 via-white/70 to-white/0" aria-hidden="true" />
      <span className="font-medium leading-tight text-white/95">Book FedEx, DHL, UPS, etc. anytime, anywhere.</span>
    </p>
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
            <div className="absolute inset-y-0 left-[calc(100%_-_1px)] hidden w-full -scale-x-100 lg:block">
              <Image {...heroImage} alt="" fill className="object-cover" />
            </div>
            <Image {...heroImage} alt="" fill className="object-cover" priority />
          </div>
          {/* Soft blue shade in the photo behind the heading (no visible edge), and behind the top lines */}
          <div className="absolute bottom-0 left-0 hidden h-[52%] w-[36%] bg-[radial-gradient(ellipse_100%_72%_at_0%_72%,rgba(6,28,80,0.8)_0%,rgba(6,28,80,0.5)_50%,rgba(6,28,80,0)_100%)] lg:block xl:bottom-auto xl:top-0 xl:h-[62%] xl:bg-[radial-gradient(ellipse_100%_60%_at_0%_40%,rgba(6,28,80,0.75)_0%,rgba(6,28,80,0.5)_50%,rgba(6,28,80,0)_100%)]" aria-hidden="true" />
          <div className="absolute inset-x-0 top-0 hidden h-[24%] bg-gradient-to-b from-[#06245f]/70 to-[#06245f]/0 lg:block" aria-hidden="true" />

          {/* Same frame as the photo, in the clear sky above the plane */}
          <div className="absolute inset-0 lg:left-auto lg:right-[var(--cards)] lg:aspect-[1672/941]">
            <div className="absolute left-[48%] top-[4%] lg:left-[47%] xl:top-[4%] -translate-x-1/2 whitespace-nowrap text-center xl:left-[42%]">
              <p className="flex items-center justify-center gap-4 text-[9.5px] font-semibold uppercase leading-none tracking-[0.2em] text-[#C9F7F4] lg:text-[10.5px] xl:text-[13px] xl:tracking-[0.26em] min-[1800px]:text-base">
                <span className="hidden h-px w-14 bg-gradient-to-r from-transparent to-[#C9F7F4]/80 xl:block min-[1800px]:w-20" aria-hidden="true" />
                Trusted Worldwide Since 2007
                <span className="hidden h-px w-14 bg-gradient-to-l from-transparent to-[#C9F7F4]/80 xl:block min-[1800px]:w-20" aria-hidden="true" />
              </p>
              <ShipOnlineText className="mt-2.5 justify-center xl:mt-4" />
            </div>
          </div>

          {/* Glass globe: dotted continents, shipping routes out of Toronto and an orbiting plane */}
          <div className="absolute top-[7%] lg:top-[5%] right-[10%] lg:right-[calc(var(--cards)_+_56px)] xl:right-[calc(var(--cards)_+_84px)] w-[150px] h-[150px] lg:w-[185px] lg:h-[185px] xl:w-[250px] xl:h-[250px] 2xl:w-[260px] 2xl:h-[260px] min-[1800px]:w-[310px] min-[1800px]:h-[310px]">
            <Globe className="absolute inset-0 pointer-events-none" />
          </div>
        </div>

        {/* Heading: plain text. On xl+ in the open sky left of the plane (bottom left on lg), sized by the screen width so it stays
            clear of it. On tablets it sits on the navy bar under the photo. */}
        <div className="px-6 pb-1 pt-6 text-white lg:absolute lg:bottom-6 lg:left-[3vw] lg:p-0 lg:[text-shadow:0_1px_10px_rgba(6,28,80,0.5)] xl:bottom-auto xl:top-[16.5%]">
          <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.025em] lg:text-[2.3vw]">
            <span className="block text-[0.62em] font-semibold leading-[1.3] tracking-[-0.01em] text-white/90">Compare Discounted</span>{' '}
            <span className="block whitespace-nowrap max-lg:inline">Courier Rates</span>{' '}
            <span className="block whitespace-nowrap text-[#ffa240] max-lg:inline">from Canada</span>{' '}
            {/* The dash stays in the text for search engines and screen readers */}
            <span className="sr-only">— </span>
            <span className="mt-[0.6em] block whitespace-nowrap text-[max(0.42em,11.5px)] font-medium leading-[1.3] tracking-normal text-white/90">Domestic, USA &amp; Worldwide</span>
          </h1>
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

      {/* Introduction under the heading (too long to sit on the photo) and the three things visitors come to do */}
      <section className="bg-[#f4f7fd]">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:py-11">
          <p className="mx-auto max-w-3xl text-center text-[17px] leading-[1.7] text-[#33406f] [text-wrap:balance]">{HOME_INTRO}</p>
          <ul className="mt-7 grid grid-cols-3 gap-4 lg:mt-8 lg:gap-5">
            {HOME_LINKS.map(({ href, label }) => {
              const { Icon, text } = LINK_CARDS[href];
              return (
                <li key={href} className="list-none">
                  <Link
                    href={href}
                    className="group flex h-full flex-col items-center gap-3 rounded-2xl border border-[#dde5f3] bg-white p-4 shadow-[0_2px_8px_rgba(11,36,89,0.05)] transition hover:border-[#1d4ed8]/50 hover:shadow-[0_8px_24px_rgba(11,36,89,0.12)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8] max-lg:text-center lg:flex-row lg:gap-4 xl:p-5"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8effd] text-[#1d4ed8]" aria-hidden="true">
                      <Icon className="h-6 w-6" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 lg:flex-1">
                      <span className="block text-[17px] font-bold leading-snug text-[#0f1a4a]">{label}</span>
                      <span className="mt-0.5 block text-sm leading-snug text-[#56617f]">{text}</span>
                    </span>
                    <ChevronRight className="hidden h-5 w-5 shrink-0 lg:block text-[#8b97b5] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1d4ed8] motion-reduce:transform-none" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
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
              <span>Serving 220+ countries<br />and territories</span>
            </span>
            <span className="hidden lg:block w-px h-9 bg-white/25" />
            <span className="inline-flex items-center gap-3 text-sm font-semibold leading-tight">
              <Headphones className="w-9 h-9 shrink-0" strokeWidth={1.4} />
              Live support: Mon–Fri, 9 AM – 6 PM
            </span>
          </div>
          <QuoteButton className="inline-flex" />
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
