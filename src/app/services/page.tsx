import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import {
  FileText, Package, Globe2, MapPin, CalendarClock, MonitorSmartphone,
  Search, Zap, Plane, ShieldCheck, ArrowRight,
} from 'lucide-react';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, pageMetadata, webPageSchema } from '@/lib/seo';

const TITLE = 'Courier Services: Domestic, International, Same-Day and Freight';
const DESCRIPTION = 'Pilot Courier services: documents and parcels, domestic and international shipping, pickup, online booking, tracking, same-day and rush, air cargo and sea freight, and customs clearance.';

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/services' });

const SERVICES = [
  { icon: FileText, title: 'Documents & letters', text: 'Envelopes and document shipments within Canada and worldwide.' },
  { icon: Package, title: 'Parcels & cartons', text: 'Boxes of all sizes, domestic and international, with door-to-door delivery.' },
  { icon: Globe2, title: 'International shipping', text: 'Ship from Canada to 200+ countries via FedEx, UPS, DHL and Purolator.' },
  { icon: MapPin, title: 'Domestic shipping', text: 'Ship across Canada, province to province, at discounted carrier rates.' },
  { icon: CalendarClock, title: 'Pickup', text: 'Pickup available on eligible services; drop-off also available.' },
  { icon: MonitorSmartphone, title: 'Online booking', text: 'Get a quote, book and pay online, and print your label right away.' },
  { icon: Search, title: 'Tracking', text: 'Track your shipment with the carrier tracking number we provide.' },
  { icon: Zap, title: 'Same-day / rush service', text: 'In a hurry? Use our same-day and rush deliveries in the GTA and major Canadian cities.' },
  { icon: Plane, title: 'Air cargo & sea freight', text: 'We offer special rates for air cargo and sea freight worldwide.' },
  { icon: ShieldCheck, title: 'Customs clearance & delivery', text: 'Fast customs clearance and delivery in the USA and Canada are our hallmark services, including duty-free options where eligible in the USA, Canada, and selected countries in Europe and Asia.' },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <JsonLd
        graph={[
          webPageSchema({ path: '/services', name: TITLE, description: DESCRIPTION }),
          breadcrumbSchema([{ name: 'Services', path: '/services' }]),
        ]}
      />
      <Navbar />

      <section className="bg-hero-gradient pt-28 pb-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <span className="text-brand-orange text-xs font-bold tracking-widest uppercase mb-3 block">OUR SERVICES</span>
          <h1 className="font-display font-800 text-4xl sm:text-5xl text-white mb-4">What We Ship, and How</h1>
          <p className="text-white/70 text-lg">From a single envelope to cargo worldwide, everything is booked online in minutes.</p>
        </div>
      </section>

      <section className="py-16 px-4">
        <ul className="max-w-5xl mx-auto grid gap-5 sm:grid-cols-2">
          {SERVICES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card p-6 flex gap-4 items-start">
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-brand-orange" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display font-700 text-lg text-brand-navy mb-1">{title}</h2>
                <p className="text-gray-600 text-sm leading-relaxed">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display font-800 text-3xl text-brand-navy mb-4">Ready to Ship?</h2>
          <p className="text-gray-500 mb-8">Get an instant quote in seconds. No account required to compare rates.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/quote" className="btn-primary py-4 px-8 text-base gap-2">Get a Quote <ArrowRight className="w-5 h-5" /></Link>
            <Link href="/contact" className="btn-secondary py-4 px-8 text-base">Contact Us</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
