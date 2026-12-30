// Home page text sections shared by phones and larger screens, so each is in the page only once.
import Link from 'next/link';
import { ArrowRight, Flag, Globe2, MapPin, MonitorSmartphone, PackageCheck, Truck } from 'lucide-react';
import { PICKUP_NOTE } from '@/lib/company';

export const HOME_INTRO =
  'Pilot Courier helps you compare FedEx, UPS, DHL and Purolator rates in one place, so you can ship documents and parcels from the GTA and anywhere in Canada at lower rates. Book door to door online 24/7, print your label, and track your shipment until delivery.';

export const HOME_LINKS = [
  { href: '/quote', label: 'Get a quote' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/track', label: 'Track your shipment' },
];

const routes = [
  { href: '/domestic-shipping-canada', icon: MapPin, title: 'Affordable Domestic Courier Shipping Across Canada', text: 'Send documents and parcels from province to province. Compare ground and express services in one quote.', more: 'Shipping across Canada' },
  { href: '/shipping-canada-to-usa', icon: Flag, title: 'Low-Cost Shipping from Canada to the USA — Compare Carrier Rates', text: 'Ship across the border with FedEx, UPS and DHL, and enter your customs details as you book.', more: 'Shipping to the USA' },
  { href: '/international-shipping-canada', icon: Globe2, title: 'Discount International Courier Shipping from Canada to 220+ Countries', text: 'Reach family, customers and suppliers worldwide with express services from the major carriers.', more: 'Shipping worldwide' },
];

const local = [
  { icon: MonitorSmartphone, title: 'Book online', text: 'Compare rates, pay and print your label from your home or office, 24/7.' },
  { icon: Truck, title: 'Carrier pickup', text: `Ask the carrier to collect from your address. ${PICKUP_NOTE}` },
  { icon: PackageCheck, title: 'Drop-off', text: 'Prefer to drop off? Take your labelled parcel to a location of the carrier you booked.' },
];

const h2 = 'text-[22px] font-extrabold leading-tight tracking-tight text-[#0f1a4a] [text-wrap:balance] md:text-[34px]';

export default function HomeSections() {
  return (
    <>
      <section aria-labelledby="routes-title" className="bg-white px-3 py-9 md:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <h2 id="routes-title" className={`text-center ${h2}`}>Where Are You Shipping?</h2>
          <ul className="mt-6 grid gap-3 md:mt-9 md:grid-cols-3 md:gap-5">
            {routes.map(({ href, icon: Icon, title, text, more }) => (
              <li key={href} className="flex flex-col rounded-2xl border border-blue-100 bg-white p-5 shadow-md shadow-blue-900/5 md:p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#1d5fe0] to-[#0f2a6b] text-white">
                  <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[17px] font-extrabold leading-snug text-[#0f1a4a] md:text-lg">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-700">{text}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <Link href="/quote" className="inline-flex items-center gap-1.5 py-2 text-sm font-bold text-[#c2410c] hover:underline underline-offset-4">
                    Get a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href={href} className="py-2 text-sm font-semibold text-[#1d4ed8] hover:underline underline-offset-4">{more}</Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="gta-title" className="bg-[#f2f6fd] px-3 py-9 md:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="gta-title" className={h2}>Courier Service in Mississauga and the GTA</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-700 md:text-base">
              Pilot Courier is based in Mississauga and serves homes and businesses across the Greater Toronto Area. Book your courier online, then choose carrier pickup or drop-off at a carrier location.
            </p>
          </div>
          <ul className="mt-6 grid gap-3 md:mt-9 md:grid-cols-3 md:gap-5">
            {local.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3.5 rounded-2xl bg-white p-4 shadow-sm md:p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[#c2410c]">
                  <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-[#0f1a4a]">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-700">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-center text-sm text-gray-700">Our Mississauga office is for administration only and does not accept parcels.</p>
        </div>
      </section>
    </>
  );
}
