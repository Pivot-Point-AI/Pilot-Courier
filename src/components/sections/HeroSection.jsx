// components/sections/HeroSection.tsx
'use client';
import Image from 'next/image';
import Link from 'next/link';
import { heroImage } from '@/lib/hero-image';
import HeroGlobe from '@/components/sections/Globe';
import { HOME_LINKS } from '@/components/sections/HomeSections';
import {
  Clock,
  Headphones,
  Globe,
  Package,
  ChevronRight,
  FileText,
  SlidersHorizontal,
  MapPin,
} from 'lucide-react';

const LINK_ICONS = { '/quote': FileText, '/how-it-works': SlidersHorizontal, '/track': MapPin };

/** Shown in the navy bar on phones and larger screens. */
export const LIVE_SUPPORT_HOURS = 'Mon–Fri, 9 AM – 6 PM';

export const CARRIERS = [
  { name: 'UPS', logo: '/carriers/ups.svg', className: 'h-[60px] w-auto max-lg:h-12', logoW: 120, logoH: 60 },
  { name: 'FedEx', logo: '/carriers/fedex.svg', className: 'h-9 w-auto max-lg:h-7', logoW: 233, logoH: 64 },
  { name: 'DHL', logo: '/carriers/dhl.svg', className: 'h-9 w-auto max-lg:h-7', logoW: 196, logoH: 43 },
  { name: 'Purolator', logo: '/carriers/purolator.svg', className: 'h-8 w-auto max-lg:h-6', logoW: 260, logoH: 45 },
];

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
            <HeroGlobe className="absolute inset-0 pointer-events-none" />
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
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-7">
          <p className="mx-auto max-w-4xl text-center text-lg leading-[1.5] text-[#1f2a52] [text-wrap:balance]">
            Pilot Courier helps you compare FedEx, UPS, DHL and Purolator rates in one place, so you can choose the best option, book your shipment, and track it from start to delivery.
          </p>
          <ul className="mt-6 grid grid-cols-3 gap-3 lg:gap-6">
            {HOME_LINKS.map(({ href, label }, i) => {
              const Icon = LINK_ICONS[href];
              const main = i === 0;
              return (
                <li key={href} className="list-none">
                  <Link
                    href={href}
                    className={`group flex min-h-[76px] items-center gap-3 rounded-xl border px-4 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8] xl:gap-5 xl:px-7 ${
                      main ? 'border-[#0b2459] bg-[#0b2459] text-white hover:bg-[#12357c]' : 'border-[#d3deef] bg-white text-[#0f1a4a] shadow-sm hover:border-[#1048b8]/60 hover:shadow-md'
                    }`}
                  >
                    <Icon className={`h-8 w-8 shrink-0 xl:h-10 xl:w-10 ${main ? '' : 'text-[#1048b8]'}`} strokeWidth={1.6} aria-hidden="true" />
                    <span className={`h-9 w-px shrink-0 max-lg:hidden ${main ? 'bg-white/50' : 'bg-[#b9c8e0]'}`} aria-hidden="true" />
                    <span className="min-w-0 flex-1 text-base font-extrabold leading-snug tracking-tight lg:text-[17px] xl:text-[21px]">{label}</span>
                    <ChevronRight className={`h-6 w-6 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none ${main ? '' : 'text-[#1048b8]'}`} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-[#0b2459]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-3.5 lg:flex-row">
          <ul className="flex items-center divide-x divide-white/50 text-[15px] font-semibold leading-snug text-white xl:text-[17px]">
            <li className="flex items-center gap-3.5 pr-5 xl:gap-5 xl:pr-12">
              <Globe className="h-10 w-10 shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Fast delivery<br />worldwide</span>
            </li>
            <li className="flex items-center gap-3.5 px-5 xl:gap-5 xl:px-11">
              <Package className="h-10 w-10 shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Serving 220+<br />countries and territories</span>
            </li>
            <li className="flex items-center gap-3.5 pl-5 xl:gap-5 xl:pl-11">
              <Headphones className="h-10 w-10 shrink-0" strokeWidth={1.4} aria-hidden="true" />
              <span>Live support<br />{LIVE_SUPPORT_HOURS}</span>
            </li>
          </ul>
          <Link href="/quote" className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2.5 rounded-xl bg-[#ff7a1a] px-5 text-base font-bold text-white transition-colors hover:bg-[#f06a0a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white xl:px-7 xl:text-lg">
            Ship smarter, save more <ChevronRight className="h-5 w-5" strokeWidth={2.6} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section aria-label="Our carriers" className="border-b border-gray-200 bg-white px-6 py-4">
        <ul className="flex items-center justify-center gap-10 lg:gap-16">
          {CARRIERS.map(({ name, logo, className, logoW, logoH }) => (
            <li key={name} className="list-none">
              <img src={logo} alt={name} width={logoW} height={logoH} className={`${className} block object-contain`} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
