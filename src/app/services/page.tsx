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

const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
const primary = `inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-orange-700 text-white font-semibold hover:bg-orange-800 transition-colors focus-visible:ring-orange-500 ${focus}`;
const onPhoto = `inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg border border-white/60 text-white font-semibold hover:bg-white hover:text-brand-navy transition-colors focus-visible:ring-white focus-visible:ring-offset-brand-navy ${focus}`;
const h2 = 'text-3xl sm:text-4xl font-bold tracking-tight text-brand-navy text-balance';

function Action({ href, children, light }: { href: string; children: React.ReactNode; light?: boolean }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-1.5 py-1 rounded-sm font-semibold underline-offset-4 hover:underline ${focus} ${light ? 'text-white focus-visible:ring-white focus-visible:ring-offset-brand-navy' : 'text-[#00529B] focus-visible:ring-[#00529B]'}`}>
      {children} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
    </Link>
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-28">
            <div className="max-w-xl">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05] text-white text-balance">What We Ship, and How</h1>
              <p className="mt-5 text-lg sm:text-xl leading-relaxed text-blue-50 max-w-[34ch]">From a single envelope to cargo worldwide, everything is booked online in minutes.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/quote" className={primary}>Get a Quote <ArrowRight className="w-5 h-5" aria-hidden /></Link>
                <Link href="/track" className={onPhoto}>Track a shipment</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Carriers */}
        <section aria-label="Carriers you can book with" className="border-b border-slate-200">
          <ul className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-wrap items-center justify-center lg:justify-between gap-x-8 gap-y-5">
            {CARRIERS.map(c => <li key={c}><CarrierLogo carrier={c} className="w-24 h-11" /></li>)}
          </ul>
        </section>

        {/* Where is it going? */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <h2 className={h2}>Across the province or across the world</h2>
          <div className="mt-10 grid md:grid-cols-[1fr_1.25fr] rounded-2xl overflow-hidden">
            {WHERE.map(({ icon: Icon, title, text, href, action }, i) => (
              <div key={title} className={`flex flex-col items-start p-8 sm:p-10 lg:p-12 min-h-[280px] ${i === 0 ? 'bg-[#e8f0fb]' : 'bg-brand-navy'}`}>
                <Icon className={`w-9 h-9 ${i === 0 ? 'text-[#00529B]' : 'text-orange-400'}`} strokeWidth={1.6} aria-hidden />
                <h3 className={`mt-auto pt-10 text-2xl sm:text-3xl font-bold tracking-tight ${i === 0 ? 'text-brand-navy' : 'text-white'}`}>{title}</h3>
                <p className={`mt-3 mb-5 text-lg leading-relaxed max-w-[38ch] ${i === 0 ? 'text-slate-700' : 'text-blue-100'}`}>{text}</p>
                <Action href={href} light={i === 1}>{action}</Action>
              </div>
            ))}
          </div>
        </section>

        {/* What are you sending? */}
        <section className="bg-slate-50 border-y border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-x-16 gap-y-10 items-center">
            <div>
              <h2 className={h2}>What are you sending?</h2>
              <Image src="/images/cta3.webp" alt="A stack of cardboard boxes ready to ship" width={376} height={376} className="hidden lg:block mt-4 w-full max-w-[360px] h-auto" />
            </div>
            <ul className="divide-y divide-slate-300">
              {WHAT.map(({ icon: Icon, title, text, href, action }) => (
                <li key={title} className="flex gap-5 sm:gap-7 py-8 first:pt-0 last:pb-0">
                  <Icon className="w-8 h-8 mt-0.5 text-[#00529B] flex-shrink-0" strokeWidth={1.6} aria-hidden />
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-brand-navy">{title}</h3>
                    <p className="mt-2 mb-3 text-slate-700 sm:text-lg leading-relaxed max-w-[48ch]">{text}</p>
                    <Action href={href}>{action}</Action>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How does it work? */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <h2 className={h2}>Booked, picked up and tracked</h2>
          <ol className="mt-12 grid md:grid-cols-3 gap-x-10 gap-y-10">
            {HOW.map(({ icon: Icon, title, text, href, action }, i) => (
              <li key={title} className="relative flex md:block gap-5">
                {/* The line joins one step to the next. */}
                {i < HOW.length - 1 && <span aria-hidden className="absolute bg-slate-300 max-md:left-[27px] max-md:top-16 max-md:-bottom-8 max-md:w-px md:left-[72px] md:-right-6 md:top-7 md:h-px" />}
                <span className="flex w-14 h-14 rounded-full bg-brand-navy text-white items-center justify-center flex-shrink-0"><Icon className="w-6 h-6" strokeWidth={1.8} aria-hidden /></span>
                <div className="md:mt-6">
                  <h3 className="text-xl font-bold tracking-tight text-brand-navy">{title}</h3>
                  <p className="mt-2 mb-3 text-slate-700 leading-relaxed max-w-[36ch]">{text}</p>
                  <Action href={href}>{action}</Action>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Urgent, or crossing a border */}
        <section className="bg-[#e8f0fb]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <h2 className={h2}>When it&apos;s urgent, or crossing a border</h2>
            <div className="mt-10 grid md:grid-cols-[1fr_1.4fr] gap-x-16 gap-y-10">
              {SPECIAL.map(({ icon: Icon, title, text, href, action }) => (
                <div key={title}>
                  <Icon className="w-8 h-8 text-orange-700" strokeWidth={1.6} aria-hidden />
                  <h3 className="mt-5 text-xl sm:text-2xl font-bold tracking-tight text-brand-navy">{title}</h3>
                  <p className="mt-2 mb-3 text-slate-700 sm:text-lg leading-relaxed max-w-[56ch]">{text}</p>
                  <Action href={href}>{action}</Action>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Next step */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div>
            <h2 className={h2}>Ready to Ship?</h2>
            <p className="mt-3 text-lg text-slate-700">Get an instant quote in seconds. No account required to compare rates.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/quote" className={primary}>Get a Quote <ArrowRight className="w-5 h-5" aria-hidden /></Link>
            <Link href="/contact" className={`inline-flex items-center justify-center h-12 px-6 rounded-lg border border-slate-400 text-brand-navy font-semibold hover:bg-slate-50 hover:border-brand-navy transition-colors focus-visible:ring-[#00529B] ${focus}`}>Contact Us</Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
