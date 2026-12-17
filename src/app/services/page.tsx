import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight, CalendarClock, FileText, Globe2, MapPin, MonitorSmartphone, Package, Plane, Search, ShieldCheck, Zap,
  type LucideIcon,
} from 'lucide-react';
import CarrierLogo from '@/components/CarrierLogo';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';
import { Reveal, ServiceGrid, TrackBox } from './_interactive';

const TITLE = 'Courier Services: Domestic, International, Same-Day and Freight';
const DESCRIPTION = 'Pilot Courier services: documents and parcels, domestic and international shipping, pickup, online booking, tracking, same-day and rush, air cargo and sea freight, and customs clearance.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/services' });

// The client's ten services, worded by the client. They are grouped by the question a visitor arrives with:
// where is it going, what is it, how does booking work, and what if it is urgent or crosses a border.
type Service = { icon: LucideIcon; title: string; text: string; href: string; action: string };

const WHERE: Service[] = [
  { icon: MapPin, title: 'Domestic shipping', text: 'Ship across Canada, province to province, at discounted carrier rates.', href: '/quote', action: 'Get a domestic quote' },
  { icon: Globe2, title: 'International shipping', text: 'Ship from Canada to 200+ countries via FedEx, UPS, DHL and Purolator.', href: '/quote', action: 'Get an international quote' },
];
const WHAT: Service[] = [
  { icon: FileText, title: 'Documents & letters', text: 'Envelopes and document shipments within Canada and worldwide.', href: '/quote', action: 'Get a quote' },
  { icon: Package, title: 'Parcels & cartons', text: 'Boxes of all sizes, domestic and international, with door-to-door delivery.', href: '/quote', action: 'Get a quote' },
  { icon: Plane, title: 'Air cargo & sea freight', text: 'We offer special rates for air cargo and sea freight worldwide.', href: '/contact', action: 'Ask for a cargo rate' },
];
const HOW: Service[] = [
  { icon: MonitorSmartphone, title: 'Online booking', text: 'Get a quote, book and pay online, and print your label right away.', href: '/booking', action: 'Start a booking' },
  { icon: CalendarClock, title: 'Pickup', text: 'Pickup available on eligible services; drop-off also available.', href: '/booking', action: 'Book with pickup' },
  { icon: Search, title: 'Tracking', text: 'Track your shipment with the carrier tracking number we provide.', href: '/track', action: 'Track a shipment' },
];
const SPECIAL: Service[] = [
  { icon: Zap, title: 'Same-day / rush service', text: 'In a hurry? Use our same-day and rush deliveries in the GTA and major Canadian cities.', href: '/contact', action: 'Ask about same-day' },
  { icon: ShieldCheck, title: 'Customs clearance & delivery', text: 'Fast customs clearance and delivery in the USA and Canada are our hallmark services, including duty-free options where eligible in the USA, Canada, and selected countries in Europe and Asia.', href: '/contact', action: 'Ask about customs' },
];

const CARRIERS = ['FedEx', 'UPS', 'DHL', 'Purolator', 'Canada Post', 'Canpar', 'ICS'];

const GROUPS = [
  { id: 'where', label: 'Domestic & international' },
  { id: 'what', label: 'What we ship' },
  { id: 'special', label: 'Same-day & customs' },
];

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
const primary = `inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-orange-700 text-white font-semibold hover:bg-orange-800 transition-colors focus-visible:ring-orange-500 ${focus}`;
const onPhoto = `inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg border border-white/60 text-white font-semibold hover:bg-white hover:text-brand-navy transition-colors focus-visible:ring-white focus-visible:ring-offset-brand-navy ${focus}`;
const h2 = 'text-3xl sm:text-4xl font-bold tracking-tight text-brand-navy text-balance';

/** The block's link. Its hit area stretches over the whole block (the nearest `relative` parent), so the block is one click target. */
function Action({ href, children, light }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-1.5 py-1 rounded-sm font-semibold underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-[''] after:rounded-[inherit] ${focus} ${light ? 'text-white focus-visible:ring-white focus-visible:ring-offset-brand-navy' : 'text-[#00529B] focus-visible:ring-[#00529B]'}`}>
      {children} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
    </Link>
  );
}


type Tone = 'white' | 'tint' | 'navy';
/** One service. The whole card is the link (see Action). */
function ServiceCard({ s, tone = 'white', accent = 'blue' }: { s: Service; tone?: Tone; accent?: 'blue' | 'orange' }) {
  const Icon = s.icon;
  const dark = tone === 'navy';
  const box = {
    white: 'bg-white border-slate-200 hover:border-[#00529B]/50',
    tint: 'bg-[#e8f0fb] border-[#d3e2f5] hover:border-[#00529B]/50',
    navy: 'bg-brand-navy border-brand-navy hover:bg-[#123077]',
  }[tone];
  const tile = dark ? 'bg-white/10 text-orange-400 group-hover:bg-orange-600 group-hover:text-white'
    : accent === 'orange' ? 'bg-orange-100 text-orange-700 group-hover:bg-orange-600 group-hover:text-white'
    : 'bg-[#e8f0fb] text-[#00529B] group-hover:bg-[#00529B] group-hover:text-white';
  return (
    <div className={`group relative flex w-full flex-col rounded-2xl border p-5 sm:p-7 transition-[transform,box-shadow,background-color,border-color] duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(12,36,97,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${box}`}>
      <div className="flex items-center gap-4 sm:block">
        <span className={`flex w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${tone === 'tint' ? 'bg-white text-[#00529B] group-hover:bg-[#00529B] group-hover:text-white' : tile}`}>
          <Icon className="w-6 h-6" strokeWidth={1.7} aria-hidden />
        </span>
        <h3 className={`sm:mt-5 text-lg sm:text-xl font-bold tracking-tight ${dark ? 'text-white' : 'text-brand-navy'}`}>{s.title}</h3>
      </div>
      <p className={`mt-3 sm:mt-2 flex-1 leading-relaxed ${dark ? 'text-blue-100' : 'text-slate-700'}`}>{s.text}</p>
      <div className={`mt-3 sm:mt-5 sm:pt-4 sm:border-t ${dark ? 'border-white/15' : tone === 'tint' ? 'border-[#d3e2f5]' : 'border-slate-100'}`}>
        <Action href={s.href} light={dark}>{s.action}</Action>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd
        graph={[
          webPageSchema({ path: '/services', name: TITLE, description: DESCRIPTION }),
          breadcrumbSchema([{ name: 'Services', path: '/services' }]),
        ]}
      />
      <Navbar />

      <main>
        {/* Hero: the photograph already shows the whole range, from a parcel to a container ship. */}
        <section className="relative isolate overflow-hidden bg-brand-navy pt-24">
          <Image src="/images/hero.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[70%_50%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(9,27,74,0.95)_0%,rgba(9,27,74,0.86)_38%,rgba(9,27,74,0.25)_75%,rgba(9,27,74,0.1)_100%)] max-md:bg-[rgba(9,27,74,0.84)]" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
            <div className="max-w-xl">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] text-white text-balance">What We Ship, and How</h1>
              <p className="mt-5 text-lg sm:text-xl leading-relaxed text-blue-50 max-w-[34ch]">From a single envelope to cargo worldwide, everything is booked online in minutes.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/quote" className={primary}>Get a Quote <ArrowRight className="w-5 h-5" aria-hidden /></Link>
                <Link href="/booking" className={onPhoto}>Start a booking</Link>
              </div>
              <TrackBox />
            </div>
          </div>
        </section>

        {/* Carriers */}
        <section aria-label="Carriers you can book with" className="border-b border-slate-200">
          <ul className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-wrap items-center justify-center lg:justify-between gap-x-8 gap-y-5">
            {CARRIERS.map(c => <li key={c} className="transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none"><CarrierLogo carrier={c} className="w-24 h-11" /></li>)}
          </ul>
        </section>

        {/* Every service, filterable */}
        <section id="services" aria-labelledby="services-title" className="bg-slate-50 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
            <Reveal>
              <h2 id="services-title" className={h2}>Our services</h2>
              <p className="mt-3 text-lg text-slate-700">Pick a service to get a quote, or ask us about it.</p>
            </Reveal>
            <Reveal delay={100} className="mt-8">
              <ServiceGrid groups={GROUPS} items={[
                { group: 'where', wide: true, node: <ServiceCard s={WHERE[0]} tone="tint" /> },
                { group: 'where', wide: true, node: <ServiceCard s={WHERE[1]} tone="navy" /> },
                ...WHAT.map(s => ({ group: 'what', node: <ServiceCard s={s} /> })),
                ...SPECIAL.map(s => ({ group: 'special', wide: true, node: <ServiceCard s={s} accent="orange" /> })),
              ]} />
            </Reveal>
          </div>
        </section>

        {/* How does it work? */}
        <section id="how" className="relative isolate overflow-hidden bg-brand-navy scroll-mt-24">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(0,82,155,0.5),transparent_60%)]" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
            <Reveal><h2 className={`${h2} !text-white`}>Booked, picked up and tracked</h2></Reveal>
            <Reveal delay={100}>
              <ol className="mt-12 grid md:grid-cols-3 gap-x-10 gap-y-10">
                {HOW.map(({ icon: Icon, title, text, href, action }, i) => (
                  <li key={title} className="group relative flex md:block gap-5">
                    {/* The line joins one step to the next, drawing itself in when the steps scroll into view. */}
                    {i < HOW.length - 1 && <span aria-hidden style={{ transitionDelay: `${300 + i * 250}ms` }} className="absolute bg-white/25 origin-top md:origin-left scale-0 group-data-[shown=true]/reveal:scale-100 transition-transform duration-700 ease-out motion-reduce:transition-none motion-reduce:scale-100 max-md:left-[27px] max-md:top-16 max-md:-bottom-8 max-md:w-px md:left-[72px] md:-right-6 md:top-7 md:h-px" />}
                    <span className="relative flex w-14 h-14 rounded-full bg-white/10 ring-1 ring-inset ring-white/20 text-white items-center justify-center flex-shrink-0 transition-[transform,background-color] duration-300 group-hover:scale-105 group-hover:bg-orange-600 group-hover:ring-orange-600 motion-reduce:transition-none">
                      <Icon className="w-6 h-6" strokeWidth={1.8} aria-hidden />
                      <span className="absolute -top-1 -right-1 flex w-6 h-6 items-center justify-center rounded-full bg-orange-600 text-white text-xs font-bold ring-2 ring-brand-navy tabular-nums" aria-hidden>{i + 1}</span>
                    </span>
                    <div className="md:mt-6">
                      <h3 className="text-xl font-bold tracking-tight text-white">{title}</h3>
                      <p className="mt-2 mb-3 text-blue-100 leading-relaxed max-w-[36ch]">{text}</p>
                      <Action href={href} light>{action}</Action>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* Next step */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <Reveal className="relative overflow-hidden rounded-3xl bg-[#e8f0fb] px-6 py-10 sm:px-12 sm:py-12 grid lg:grid-cols-[1fr_auto] items-center gap-8">
            <div>
              <h2 className={h2}>Ready to Ship?</h2>
              <p className="mt-3 text-lg text-slate-700">Get an instant quote in seconds. No account required to compare rates.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/quote" className={primary}>Get a Quote <ArrowRight className="w-5 h-5" aria-hidden /></Link>
                <Link href="/contact" className={`inline-flex items-center justify-center h-12 px-6 rounded-lg border border-slate-400 bg-white text-brand-navy font-semibold hover:border-brand-navy transition-colors focus-visible:ring-[#00529B] ${focus}`}>Contact Us</Link>
              </div>
            </div>
            <Image src="/images/cta3.webp" alt="" width={376} height={376} className="hidden lg:block w-64 h-auto -my-6" />
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
